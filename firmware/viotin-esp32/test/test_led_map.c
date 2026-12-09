#include "led_map.h"
#include "viotin_config.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

static int g_failed = 0;

static void expect(int cond, const char *message) {
    if (cond) return;
    fprintf(stderr, "FAIL %s\n", message);
    g_failed = 1;
}

static void expect_near(float actual, float expected, const char *message) {
    if (fabsf(actual - expected) < 0.001f) return;
    fprintf(stderr, "FAIL %s got %.4f expected %.4f\n", message, actual, expected);
    g_failed = 1;
}

int main(void) {
    ViotinMap map = viotin_default_map();
    expect(viotin_led_count(&map) == 100, "4 strings x 25 semitones");
    expect_near(viotin_distance_mm(0, 328.0f), 0.0f, "nut");
    expect_near(viotin_distance_mm(12, 328.0f), 164.0f, "octave is half the string");
    expect_near(viotin_distance_mm(24, 328.0f), 246.0f, "two octaves is three quarters");
    float first = 328.0f * (1.0f - powf(2.0f, -1.0f / 12.0f));
    expect_near(viotin_distance_mm(1, 328.0f), first, "first semitone formula");

    expect(viotin_led_index(&map, 0, 0) == 0, "G open");
    expect(viotin_led_index(&map, 0, 24) == 24, "G two octaves");
    expect(viotin_led_index(&map, 1, 0) == 25, "D open follows G");
    expect(viotin_led_index(&map, 3, 24) == 99, "E two octaves is the last LED");
    expect(viotin_led_index(&map, -1, 0) == -1, "bad string");
    expect(viotin_led_index(&map, 0, 25) == -1, "past the last fret");

    ViotinMap frets = map;
    frets.order = 1;
    expect(viotin_led_index(&frets, 0, 0) == 0, "fret-major G open");
    expect(viotin_led_index(&frets, 1, 0) == 1, "fret-major D open");
    expect(viotin_led_index(&frets, 0, 1) == 4, "fret-major next fret");

    ViotinMap shorter = map;
    shorter.string_count = 4;
    shorter.semitones_per_string = 13;
    expect(viotin_led_count(&shorter) == 52, "configurable length");
    expect(viotin_led_index(&shorter, 1, 0) == 13, "shorter string-major stride");

    int string_index = 0;
    int semitone = 0;
    expect(viotin_place(69, &string_index, &semitone) == 1, "A4 places");
    expect(string_index == 2 && semitone == 0, "A4 is open A");
    expect(viotin_place(55, &string_index, &semitone) == 1, "G3 places");
    expect(string_index == 0 && semitone == 0, "G3 is open G");
    expect(viotin_place(72, &string_index, &semitone) == 1, "C5 places");
    expect(string_index == 2 && semitone == 3, "C5 is three semitones on A");
    expect(viotin_place(100, &string_index, &semitone) == 1, "E7 places");
    expect(string_index == 3 && semitone == 24, "E7 is two octaves on E");
    expect(viotin_place(40, &string_index, &semitone) == 0, "below G3 does not place");

    PlayedPitch played;
    memset(&played, 0, sizeof(played));
    LedCommandIn cmd;
    memset(&cmd, 0, sizeof(cmd));
    LedLight light;

    cmd.mode = VIOTIN_MODE_TUNE;
    played.valid = 1;
    played.midi = 69;
    played.cents = 0;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.lit && light.index == 50 && light.g == VIOTIN_COLOR_GREEN_G && light.r == 0, "in-tune A4 is green on open A");

    played.cents = -8;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.lit && light.r == VIOTIN_COLOR_RED_R && light.b == 0, "flat is red");

    played.cents = 8;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.lit && light.b == VIOTIN_COLOR_BLUE_B && light.r == 0, "sharp is blue");

    played.cents = 5;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.g == VIOTIN_COLOR_GREEN_G, "plus 5 cents is still in tune");

    played.cents = -5;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.g == VIOTIN_COLOR_GREEN_G, "minus 5 cents is still in tune");

    played.valid = 0;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(!light.lit, "tuner stays dark without a pitch");

    memset(&cmd, 0, sizeof(cmd));
    cmd.mode = VIOTIN_MODE_LESSON;
    cmd.midi = 72;
    cmd.string_index = 2;
    cmd.semitone = 3;
    played.valid = 0;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.lit && light.index == 53 && light.r == 255 && light.g == 160, "lesson target waits in amber");

    played.valid = 1;
    played.midi = 72;
    played.cents = 2;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.lit && light.g == VIOTIN_COLOR_GREEN_G && light.index == 53, "lesson hit turns green");

    played.cents = -20;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.r == VIOTIN_COLOR_RED_R && light.index == 53, "lesson hit but flat stays on the target");

    played.midi = 55;
    played.cents = 0;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.index == 53 && light.r == 255, "wrong note keeps the amber target");

    // Honor an explicit fingering that is not the lowest position.
    cmd.midi = 69;
    cmd.string_index = 1;
    cmd.semitone = 7;
    played.valid = 0;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(light.index == viotin_led_index(&map, 1, 7), "lesson can light A4 on the D string");

    cmd.mode = VIOTIN_MODE_OFF;
    viotin_led_decision(&map, &played, &cmd, &light);
    expect(!light.lit, "off clears the board");

    if (g_failed) {
        fprintf(stderr, "led map tests failed\n");
        return 1;
    }
    printf("led map tests passed\n");
    return 0;
}

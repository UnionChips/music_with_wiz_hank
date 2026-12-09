CC := gcc
CFLAGS := -std=c11 -Wall -Wextra -Werror -O2 -I../include
LDFLAGS := -lm

.PHONY: test clean

test: test_yin test_led_map test_ble_proto
	./test_yin
	./test_led_map
	./test_ble_proto

test_yin: test_yin.c ../src/yin.c ../src/notes.c
	$(CC) $(CFLAGS) -o $@ test_yin.c ../src/yin.c ../src/notes.c $(LDFLAGS)

test_led_map: test_led_map.c ../src/led_map.c
	$(CC) $(CFLAGS) -o $@ test_led_map.c ../src/led_map.c $(LDFLAGS)

test_ble_proto: test_ble_proto.c ../src/ble_proto.c
	$(CC) $(CFLAGS) -o $@ test_ble_proto.c ../src/ble_proto.c $(LDFLAGS)

clean:
	rm -f test_yin test_led_map test_ble_proto

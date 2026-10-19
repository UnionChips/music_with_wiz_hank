"""
Robotiar Hardware Integration Module
Handles MIDI/USB communication with Robotiar LED frets and audio synthesis
"""

import struct
import time
from typing import List, Dict, Optional
from enum import Enum

class RobotiarConnection:
    """Manages USB/MIDI connection to Robotiar hardware"""
    
    def __init__(self, device_id: Optional[str] = None):
        self.device_id = device_id
        self.connected = False
        self.midi_out = None
        try:
            import mido
            self.mido = mido
            self._init_midi()
        except ImportError:
            print("⚠️  mido not installed. Run: pip install mido python-rtmidi")
    
    def _init_midi(self):
        """Initialize MIDI output to Robotiar"""
        try:
            available_outputs = self.mido.get_output_names()
            if not available_outputs:
                print("No MIDI outputs found. Ensure Robotiar is connected.")
                return
            
            # Look for Robotiar device
            robotiar_output = None
            for output_name in available_outputs:
                if 'robotiar' in output_name.lower() or 'guitar' in output_name.lower():
                    robotiar_output = output_name
                    break
            
            if not robotiar_output:
                robotiar_output = available_outputs[0]  # Default to first available
            
            self.midi_out = self.mido.open_output(robotiar_output)
            self.connected = True
            print(f"✓ Connected to Robotiar: {robotiar_output}")
        except Exception as e:
            print(f"Error initializing MIDI: {e}")

    def send_led_sequence(self, fret_sequence: List[int], string_sequence: List[int], 
                         timing_ms: List[int], intensity: int = 127):
        """
        Send LED activation sequence to Robotiar frets
        
        Args:
            fret_sequence: Fret numbers [1-24]
            string_sequence: String numbers [1-6, where 6=low E]
            timing_ms: Delay in ms before each LED lights up
            intensity: LED brightness [0-127]
        """
        if not self.connected or not self.midi_out:
            print("Robotiar not connected")
            return
        
        try:
            for i, (fret, string_num, delay_ms) in enumerate(zip(fret_sequence, string_sequence, timing_ms)):
                # Convert fret/string to MIDI note
                # String 6 = MIDI 40 (low E), String 1 = MIDI 65 (high E)
                base_notes = {6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64}
                midi_note = base_notes.get(string_num, 40) + (fret - 1)
                
                # Schedule LED
                time.sleep(delay_ms / 1000.0)
                
                # Send note-on (lights LED)
                msg = self.mido.Message('note_on', note=midi_note, velocity=intensity, channel=0)
                self.midi_out.send(msg)
                
                # Send note-off after short duration
                time.sleep(0.1)
                msg_off = self.mido.Message('note_off', note=midi_note, velocity=0, channel=0)
                self.midi_out.send(msg_off)
        
        except Exception as e:
            print(f"Error sending LED sequence: {e}")

    def send_backing_track(self, backing_track_name: str, tempo_bpm: int):
        """Send backing track control to Robotiar"""
        if not self.connected:
            print("Robotiar not connected")
            return
        
        try:
            # CC message for backing track selection (example: CC 20 = track select)
            msg = self.mido.Message('control_change', control=20, value=self._track_name_to_value(backing_track_name), channel=0)
            self.midi_out.send(msg)
            
            # CC for tempo
            tempo_cc_value = int((tempo_bpm - 60) / 2)  # Map 60-200 BPM to 0-70
            msg_tempo = self.mido.Message('control_change', control=21, value=tempo_cc_value, channel=0)
            self.midi_out.send(msg_tempo)
        
        except Exception as e:
            print(f"Error sending backing track: {e}")
    
    def _track_name_to_value(self, track_name: str) -> int:
        """Map track name to MIDI CC value"""
        tracks = {
            'pentatonic_minor': 0,
            'blues': 1,
            'rock': 2,
            'blues_shuffle': 3,
            'funk': 4,
            'clean_lead': 5,
        }
        return tracks.get(track_name.lower(), 0)

    def disconnect(self):
        """Close MIDI connection"""
        if self.midi_out:
            self.midi_out.close()
            self.connected = False
            print("Disconnected from Robotiar")


class RobotiarAudioEngine:
    """Generate audio for Robotiar exercises"""
    
    def __init__(self, sample_rate: int = 44100):
        self.sample_rate = sample_rate
        try:
            import numpy as np
            self.np = np
        except ImportError:
            print("⚠️  numpy not installed. Run: pip install numpy scipy")
    
    def generate_note_sequence(self, notes: List[int], durations_ms: List[int], 
                               tempo_bpm: int = 120) -> bytes:
        """
        Generate WAV-formatted audio for a sequence of notes
        
        Args:
            notes: MIDI note numbers
            durations_ms: Duration of each note in milliseconds
            tempo_bpm: Tempo in beats per minute
        
        Returns:
            WAV file bytes
        """
        if not hasattr(self, 'np'):
            print("NumPy required for audio generation")
            return b''
        
        try:
            audio_data = self.np.array([], dtype=self.np.float32)
            
            for note, duration_ms in zip(notes, durations_ms):
                # Generate sine wave for this note
                frequency = 440 * (2 ** ((note - 69) / 12))  # A4 = 440 Hz
                num_samples = int((duration_ms / 1000.0) * self.sample_rate)
                t = self.np.linspace(0, duration_ms / 1000.0, num_samples, False)
                
                # Sine wave with envelope (fade in/out)
                envelope = self.np.ones_like(t)
                fade_samples = int(self.sample_rate * 0.01)  # 10ms fade
                if fade_samples > 0:
                    envelope[:fade_samples] = self.np.linspace(0, 1, fade_samples)
                    envelope[-fade_samples:] = self.np.linspace(1, 0, fade_samples)
                
                wave = 0.3 * self.np.sin(2 * self.np.pi * frequency * t) * envelope
                audio_data = self.np.concatenate([audio_data, wave])
            
            # Add silence at end
            silence = self.np.zeros(int(self.sample_rate * 0.5), dtype=self.np.float32)
            audio_data = self.np.concatenate([audio_data, silence])
            
            # Convert to 16-bit PCM
            audio_int16 = (audio_data * 32767).astype(self.np.int16)
            
            return self._create_wav_header(audio_int16.tobytes(), self.sample_rate)
        
        except Exception as e:
            print(f"Error generating audio: {e}")
            return b''
    
    def _create_wav_header(self, pcm_data: bytes, sample_rate: int) -> bytes:
        """Create WAV file header"""
        num_samples = len(pcm_data) // 2
        byte_rate = sample_rate * 2 * 1  # 16-bit, mono
        
        wav_header = b'RIFF'
        wav_header += struct.pack('<I', 36 + len(pcm_data))
        wav_header += b'WAVE'
        wav_header += b'fmt '
        wav_header += struct.pack('<I', 16)  # Subchunk1Size
        wav_header += struct.pack('<H', 1)   # AudioFormat (PCM)
        wav_header += struct.pack('<H', 1)   # NumChannels
        wav_header += struct.pack('<I', sample_rate)  # SampleRate
        wav_header += struct.pack('<I', byte_rate)  # ByteRate
        wav_header += struct.pack('<H', 2)   # BlockAlign
        wav_header += struct.pack('<H', 16)  # BitsPerSample
        wav_header += b'data'
        wav_header += struct.pack('<I', len(pcm_data))
        wav_header += pcm_data
        
        return wav_header

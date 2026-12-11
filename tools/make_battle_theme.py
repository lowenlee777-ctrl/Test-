"""
make_battle_theme.py  --  LAST SIGNAL battle theme generator

Makes an ORIGINAL, mildly dramatic battle song for a kids' science game.
Style idea: a "big robot battle" march (driving bass, brass, snare),
but softened for kids: lighter drums, gentle volume, a bright major-key
middle part with bells, and a hopeful ending.

Only uses Python's standard library (no numpy needed).

Run it:
    python tools/make_battle_theme.py

It writes:  lumina/assets/audio/battle_theme.wav
"""

import math
import random
import struct
import wave
from pathlib import Path

# ---------------------------------------------------------------
# 1. Basic settings
# ---------------------------------------------------------------
SAMPLE_RATE = 44100           # samples per second (CD quality)
BPM = 132                     # tempo: a steady, confident march
BEAT = 60.0 / BPM             # length of one beat (quarter note) in seconds
EIGHTH = BEAT / 2             # length of one eighth note
BAR = BEAT * 4                # 4 beats in a bar

OUTPUT = Path(__file__).resolve().parent.parent / "lumina" / "assets" / "audio" / "battle_theme.wav"

random.seed(7)                # same "random" drum noise every time


# ---------------------------------------------------------------
# 2. Helpers
# ---------------------------------------------------------------
def midi_to_freq(note):
    """Turn a MIDI note number (60 = middle C) into a frequency in Hz."""
    return 440.0 * 2 ** ((note - 69) / 12)


# Note names -> MIDI numbers, so the melody is easy to read.
NOTE_BASE = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5,
             "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}


def n(name):
    """'D5' -> 74.  The last character is the octave."""
    return NOTE_BASE[name[:-1]] + 12 * (int(name[-1]) + 1)


# Chords used in the song (as note names, low to high).
CHORDS = {
    "Dm": ["D3", "F3", "A3"],
    "D":  ["D3", "F#3", "A3"],
    "F":  ["F3", "A3", "C4"],
    "Gm": ["G3", "Bb3", "D4"],
    "A":  ["A3", "C#4", "E4"],
    "Bb": ["Bb2", "D3", "F3"],
    "C":  ["C3", "E3", "G3"],
}


class Track:
    """A big list of numbers (the sound wave) that we add notes into."""

    def __init__(self, seconds):
        self.samples = [0.0] * int(seconds * SAMPLE_RATE)

    def add(self, start, values):
        """Mix a list of sample values into the track starting at time `start`."""
        i0 = int(start * SAMPLE_RATE)
        buf = self.samples
        for i, v in enumerate(values):
            j = i0 + i
            if j >= len(buf):
                break
            buf[j] += v


def envelope(i, total, attack, release):
    """Volume shape of a note: fade in over `attack`, fade out over `release` (in samples)."""
    if i < attack:
        return i / attack
    if i > total - release:
        return max(0.0, (total - i) / release)
    return 1.0


# ---------------------------------------------------------------
# 3. Instruments (each returns a list of samples)
# ---------------------------------------------------------------
def brass(freq, seconds, volume):
    """Soft brass: a sawtooth wave, smoothed by a low-pass filter, with a little vibrato."""
    total = int(seconds * SAMPLE_RATE)
    attack = int(0.03 * SAMPLE_RATE)
    release = int(0.06 * SAMPLE_RATE)
    out = []
    phase = 0.0
    smooth = 0.0
    alpha = 0.25                       # lower = softer, rounder tone
    for i in range(total):
        t = i / SAMPLE_RATE
        vib = 1.0 + 0.0015 * math.sin(2 * math.pi * 5.5 * t) * min(1.0, t / 0.25)
        phase = (phase + freq * vib / SAMPLE_RATE) % 1.0
        saw = 2 * phase - 1
        smooth += alpha * (saw - smooth)
        out.append(smooth * volume * envelope(i, total, attack, release))
    return out


def strings(freq, seconds, volume):
    """Warm pad: two slightly detuned, very smoothed sawtooth waves with a slow fade-in."""
    total = int(seconds * SAMPLE_RATE)
    attack = int(0.25 * SAMPLE_RATE)
    release = int(0.2 * SAMPLE_RATE)
    out = []
    p1 = p2 = 0.0
    smooth = 0.0
    for i in range(total):
        p1 = (p1 + freq * 0.999 / SAMPLE_RATE) % 1.0
        p2 = (p2 + freq * 1.001 / SAMPLE_RATE) % 1.0
        wave_ = (2 * p1 - 1) + (2 * p2 - 1)
        smooth += 0.1 * (wave_ - smooth)
        out.append(smooth * 0.5 * volume * envelope(i, total, attack, release))
    return out


def bass(freq, seconds, volume):
    """Plucky bass: a triangle wave that fades quickly (keeps the march moving)."""
    total = int(seconds * SAMPLE_RATE)
    out = []
    phase = 0.0
    for i in range(total):
        phase = (phase + freq / SAMPLE_RATE) % 1.0
        tri = 4 * abs(phase - 0.5) - 1
        decay = math.exp(-i / (0.18 * SAMPLE_RATE))
        out.append(tri * volume * decay * envelope(i, total, 40, 400))
    return out


def bell(freq, seconds, volume):
    """Glockenspiel-like bell: sine wave plus a higher partial, ringing out."""
    total = int(seconds * SAMPLE_RATE)
    out = []
    for i in range(total):
        t = i / SAMPLE_RATE
        tone = (math.sin(2 * math.pi * freq * t)
                + 0.3 * math.sin(2 * math.pi * freq * 2 * t)
                + 0.1 * math.sin(2 * math.pi * freq * 3 * t))
        out.append(tone * volume * math.exp(-t * 4.0) * envelope(i, total, 20, 200))
    return out


def kick(volume):
    """Soft kick / timpani: a sine wave whose pitch drops fast."""
    total = int(0.3 * SAMPLE_RATE)
    out = []
    phase = 0.0
    for i in range(total):
        t = i / SAMPLE_RATE
        freq = 55 + 70 * math.exp(-t * 30)
        phase += 2 * math.pi * freq / SAMPLE_RATE
        out.append(math.sin(phase) * volume * math.exp(-t * 9))
    return out


def snare(volume, length=0.18):
    """Light snare: filtered noise that dies away quickly."""
    total = int(length * SAMPLE_RATE)
    out = []
    smooth = 0.0
    for i in range(total):
        t = i / SAMPLE_RATE
        noise = random.uniform(-1, 1)
        smooth += 0.5 * (noise - smooth)       # takes off the harshest hiss
        body = 0.3 * math.sin(2 * math.pi * 190 * t)
        out.append((smooth + body) * volume * math.exp(-t * 22))
    return out


# ---------------------------------------------------------------
# 4. The song (all ORIGINAL melodies)
#    Melody notes are (note, length in eighth notes). 8 eighths = 1 bar.
#    None means a rest.
# ---------------------------------------------------------------
INTRO_CHORDS = ["Dm", "Dm", "Bb", "A"]
INTRO_MELODY = [
    # bars 1-3: brass hits only (played in the code below)
    (None, 8), (None, 8), (None, 8),
    # bar 4: a short rising call into the main part
    ("A4", 1), ("D5", 1), ("E5", 1), ("F5", 1), ("E5", 2), ("A4", 2),
]

# Part A: D minor, the "mission" theme (a little serious, still friendly and heroic)
A_CHORDS = ["Dm", "Bb", "F", "C", "Dm", "Bb", "C", "A"]
A_MELODY = [
    ("D5", 2), ("A4", 1), ("D5", 1), ("E5", 2), ("F5", 2),
    ("E5", 2), ("D5", 2), ("A4", 4),
    ("A4", 2), ("C5", 1), ("F5", 1), ("G5", 3), ("F5", 1),
    ("E5", 2), ("F5", 2), ("G5", 2), ("C5", 2),
    ("D5", 2), ("A4", 1), ("D5", 1), ("F5", 2), ("A5", 2),
    ("G5", 2), ("F5", 2), ("D5", 2), ("Bb4", 2),
    ("G5", 3), ("F5", 1), ("E5", 2), ("D5", 2),
    ("E5", 4), ("C#5", 2), ("A4", 2),
]

# Part B: F major, the "science saves the day" lift (bright, with bells)
B_CHORDS = ["F", "C", "Dm", "Bb", "F", "C", "Bb", "A"]
B_MELODY = [
    ("F5", 2), ("A5", 2), ("C6", 4),
    ("G5", 2), ("E5", 2), ("C5", 4),
    ("D5", 2), ("F5", 2), ("A5", 3), ("G5", 1),
    ("F5", 2), ("D5", 2), ("Bb4", 4),
    ("F5", 2), ("A5", 2), ("C6", 3), ("D6", 1),
    ("C6", 2), ("G5", 2), ("E5", 4),
    ("F5", 2), ("G5", 2), ("Bb5", 2), ("D6", 2),
    ("C#6", 4), ("A5", 4),
]

# Order of the parts. The ending uses a D MAJOR chord, so it finishes hopeful.
SECTIONS = [
    ("intro", INTRO_CHORDS, INTRO_MELODY),
    ("A", A_CHORDS, A_MELODY),
    ("B", B_CHORDS, B_MELODY),
    ("A", A_CHORDS, A_MELODY),
    ("end", ["D", "D"], [("D5", 8), (None, 8)]),
]


def main():
    total_bars = sum(len(chords) for _, chords, _ in SECTIONS)
    song = Track(total_bars * BAR + 2.0)          # +2 s so the last notes ring out

    bar_start = 0.0
    for name, chords, melody in SECTIONS:
        section_start = bar_start
        print(f"Building section {name} ...")

        for bar_index, chord_name in enumerate(chords):
            t0 = bar_start + bar_index * BAR
            chord = [n(x) for x in CHORDS[chord_name]]
            root = chord[0]
            last_bar = bar_index == len(chords) - 1

            # --- Strings pad: hold the chord for the whole bar ---
            if name != "intro":
                for note in chord:
                    song.add(t0, strings(midi_to_freq(note + 12), BAR, 0.05))

            # --- Bass ---
            if name == "intro":
                # One big, soft hit per bar
                song.add(t0, bass(midi_to_freq(root - 12), BEAT * 2, 0.35))
            elif name == "end":
                song.add(t0, bass(midi_to_freq(root - 12), BAR, 0.3))
            else:
                # Marching eighth notes: root, root, octave, root ...
                pattern = [0, 0, 12, 0, 0, 0, 12, 7]
                for k, step in enumerate(pattern):
                    song.add(t0 + k * EIGHTH, bass(midi_to_freq(root - 12 + step), EIGHTH * 0.9, 0.22))

            # --- Drums (kept light for kids) ---
            if name == "intro":
                song.add(t0, kick(0.45))
                # marching snare: 2 and 4, plus a short fill in the last intro bar
                song.add(t0 + BEAT, snare(0.08))
                song.add(t0 + 3 * BEAT, snare(0.08))
                if last_bar:
                    for k in range(4):
                        song.add(t0 + 3 * BEAT + k * EIGHTH / 2, snare(0.05 + 0.02 * k, 0.08))
                # serious (minor-key) brass chord stabs on beat 1 and the "and" of 2
                for note in chord:
                    song.add(t0, brass(midi_to_freq(note + 12), BEAT * 1.2, 0.07))
                    song.add(t0 + BEAT * 1.5, brass(midi_to_freq(note + 12), EIGHTH, 0.06))
            elif name == "end":
                if bar_index == 0:
                    song.add(t0, kick(0.5))
                    song.add(t0, snare(0.12, 0.3))
            else:
                for beat in range(4):
                    tb = t0 + beat * BEAT
                    if beat in (0, 2):
                        song.add(tb, kick(0.4))
                    else:
                        song.add(tb, snare(0.12))
                if last_bar:
                    # little snare fill into the next part
                    for k in range(4):
                        song.add(t0 + 3 * BEAT + k * EIGHTH / 2, snare(0.05 + 0.02 * k, 0.08))

            # --- Bells: sparkle only in the bright part B and the ending ---
            # (bells sound cheerful, so the intro and part A skip them)
            bell_volume = {"intro": 0, "A": 0, "B": 0.05, "end": 0.06}[name]
            if bell_volume == 0:
                continue
            arp = chord + [chord[1] + 12]
            for k in range(8):
                note = arp[k % len(arp)] + 24
                song.add(t0 + k * EIGHTH, bell(midi_to_freq(note), 0.5, bell_volume))

        # --- Melody (brass) ---
        t = section_start
        for note, length in melody:
            seconds = length * EIGHTH
            if note is not None:
                song.add(t, brass(midi_to_freq(n(note)), seconds * 0.95, 0.22))
            t += seconds

        bar_start += len(chords) * BAR

    # ---------------------------------------------------------------
    # 5. Simple echo (room sound), then make the volume safe
    # ---------------------------------------------------------------
    print("Adding room echo ...")
    buf = song.samples
    for delay_s, amount in ((0.07, 0.10), (0.15, 0.05)):
        d = int(delay_s * SAMPLE_RATE)
        for i in range(len(buf) - 1, d - 1, -1):
            buf[i] += buf[i - d] * amount

    peak = max(abs(x) for x in buf) or 1.0
    scale = 0.85 / peak           # leave a bit of headroom so it never clips

    # Fade the very end out smoothly
    fade = int(1.5 * SAMPLE_RATE)
    for i in range(fade):
        buf[-fade + i] *= 1 - i / fade

    # ---------------------------------------------------------------
    # 6. Save as a 16-bit mono WAV file
    # ---------------------------------------------------------------
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUTPUT), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SAMPLE_RATE)
        f.writeframes(b"".join(struct.pack("<h", int(x * scale * 32767)) for x in buf))

    print(f"Done! {len(buf) / SAMPLE_RATE:.1f} seconds saved to {OUTPUT}")


if __name__ == "__main__":
    main()

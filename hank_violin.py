import sys
import os

# ───────────────────────────────────────────────────────────────────────────────────
# --- HIERONYMUS PATH REPAIR ENGINE ---
# Manually forces Python 3.13 to locate its internal Tcl/Tk window-drawing assets
python_base = r"C:\Users\union_bit\AppData\Local\Programs\Python\Python313"
os.environ['TCL_LIBRARY'] = os.path.join(python_base, "tcl", "tcl8.6")
os.environ['TK_LIBRARY'] = os.path.join(python_base, "tcl", "tk8.6")
# ───────────────────────────────────────────────────────────────────────────────────

import tkinter as tk
from tkinter import ttk

class HieronymusApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Learn a Violin Song with Hieronymus")
        self.root.geometry("900x550")
        
        # Classy Starbucks Dark-Mode Palette (Rich Wood Browns and Charcoal tones)
        self.bg_dark = "#1E1A17"      # Deep Espresso
        self.panel_dark = "#2C2520"   # Warm Roasted Walnut
        self.accent_gold = "#D4AF37"  # Classy Gold Text
        self.text_light = "#F5F5F0"   # Clean Off-White
        self.hank_green = "#1ED760"   # Glowing System Green
        
        self.root.configure(bg=self.bg_dark)
        self.setup_homepage()

    def setup_homepage(self):
        # 1. Main Header Title
        title_label = tk.Label(
            self.root, 
            text="LEARN A VIOLIN SONG WITH HIERONYMUS", 
            font=("Helvetica", 20, "bold"), 
            fg=self.accent_gold, 
            bg=self.bg_dark
        )
        title_label.pack(pady=(40, 5))
        
        subtitle_label = tk.Label(
            self.root, 
            text="No Key Signatures. No Clutter. Just Play.", 
            font=("Helvetica", 12, "italic"), 
            fg=self.text_light, 
            bg=self.bg_dark
        )
        subtitle_label.pack(pady=(0, 30))

        # 2. Search Bar Simulation UI Overlay
        search_frame = tk.Frame(self.root, bg=self.panel_dark, padx=10, pady=10)
        search_frame.pack(fill="x", padx=100, pady=10)
        
        search_text = tk.Label(
            search_frame, 
            text="🔍  Search songs, artists, or guitar chords (e.g., 'Am')...", 
            font=("Helvetica", 11), 
            fg="#88807A", 
            bg=self.panel_dark,
            anchor="w"
        )
        search_text.pack(fill="x")

        # 3. Featured Tracks Section Label
        tracks_label = tk.Label(
            self.root, 
            text="Featured Tracks", 
            font=("Helvetica", 14, "bold"), 
            fg=self.text_light, 
            bg=self.bg_dark,
            anchor="w"
        )
        tracks_label.pack(fill="x", padx=100, pady=(30, 10))

        # 4. Song Card Frame (Stairway to Heaven)
        song_card = tk.Frame(self.root, bg=self.panel_dark, bd=1, relief="groove", padx=20, pady=20)
        song_card.pack(fill="x", padx=100, pady=10)
        
        song_title = tk.Label(
            song_card, 
            text="Stairway to Heaven", 
            font=("Helvetica", 14, "bold"), 
            fg=self.text_light, 
            bg=self.panel_dark
        )
        song_title.pack(side="left", anchor="w")
        
        song_artist = tk.Label(
            song_card, 
            text=" - Led Zeppelin (Intro)", 
            font=("Helvetica", 11), 
            fg="#BAAFAF", 
            bg=self.panel_dark
        )
        song_artist.pack(side="left", anchor="w")

        # Start Button that will trigger the note engine
        start_btn = tk.Button(
            song_card, 
            text="START PRACTICE", 
            font=("Helvetica", 10, "bold"), 
            fg=self.bg_dark, 
            bg=self.accent_gold, 
            activebackground=self.text_light,
            padx=15, 
            pady=5,
            command=self.launch_stairway
        )
        start_btn.pack(side="right")

        # 5. Bottom Status Bar (Hank Voice System Monitor)
        status_bar = tk.Frame(self.root, bg="#12100E", pady=10, padx=20)
        status_bar.pack(side="bottom", fill="x")
        
        hank_indicator = tk.Label(
            status_bar, 
            text="🎙️ HANK VOICE SYSTEM: ONLINE", 
            font=("Helvetica", 10, "bold"), 
            fg=self.hank_green, 
            bg="#12100E"
        )
        hank_indicator.pack(side="left")
        
        prompt_text = tk.Label(
            status_bar, 
            text='Say "Hank, play Stairway" or click a song to begin practicing.', 
            font=("Helvetica", 10, "italic"), 
            fg="#88807A", 
            bg="#12100E"
        )
        prompt_text.pack(side="right")

    def launch_stairway(self):
        """Triggers the launch transition into the custom playing layout"""
        print("\n🚀 Hank Engine Initialized...")
        print(" Loading background wood textures...")
        print(" Mapping Stairway to Heaven timeline data...")
        print(" Pop-up target lines activated. Ready to play!")

if __name__ == "__main__":
    root = tk.Tk()
    app = HieronymusApp(root)
    root.mainloop()
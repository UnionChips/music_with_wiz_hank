import sys
import os
import json
import requests
from threading import Thread
import time

# Tkinter GUI setup
python_base = r"C:\Users\union_bit\AppData\Local\Programs\Python\Python313"
os.environ['TCL_LIBRARY'] = os.path.join(python_base, "tcl", "tcl8.6")
os.environ['TK_LIBRARY'] = os.path.join(python_base, "tcl", "tk8.6")

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox

class RobotiarTeacherApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Robotiar Guitar Teacher - Powered by AWS AI")
        self.root.geometry("1100x800")
        
        # Electric guitar color scheme (dark metal aesthetic)
        self.bg_dark = "#0F0F0F"
        self.panel_dark = "#1A1A1A"
        self.accent_electric = "#00FF41"  # Neon green (electric vibe)
        self.accent_red = "#FF0033"      # Electric red
        self.text_light = "#F0F0F0"
        
        self.root.configure(bg=self.bg_dark)
        self.backend_url = "http://localhost:3000"
        self.current_lesson = None
        
        self.setup_ui()

    def setup_ui(self):
        # Header
        header = tk.Frame(self.root, bg=self.panel_dark, height=80)
        header.pack(fill="x", pady=0)
        
        title = tk.Label(
            header,
            text="🎸 ROBOTIAR GUITAR WIZARD",
            font=("Courier New", 22, "bold"),
            fg=self.accent_electric,
            bg=self.panel_dark
        )
        title.pack(pady=(10, 5))
        
        subtitle = tk.Label(
            header,
            text="LED-Guided Electric Guitar Learning | Powered by AWS AI & Robotiar",
            font=("Courier New", 10),
            fg=self.accent_red,
            bg=self.panel_dark
        )
        subtitle.pack()

        # Main content
        content = tk.Frame(self.root, bg=self.bg_dark)
        content.pack(fill="both", expand=True, padx=15, pady=15)

        # Left panel - Input
        left = tk.Frame(content, bg=self.panel_dark, padx=15, pady=15)
        left.pack(side="left", fill="both", expand=True, padx=(0, 10))
        
        input_label = tk.Label(
            left,
            text="What do you want to learn?",
            font=("Courier New", 11, "bold"),
            fg=self.accent_electric,
            bg=self.panel_dark
        )
        input_label.pack(anchor="w", pady=(0, 10))
        
        self.prompt_input = tk.Text(
            left,
            font=("Courier New", 10),
            bg="#2A2A2A",
            fg=self.text_light,
            insertbackground=self.accent_electric,
            height=6,
            wrap="word"
        )
        self.prompt_input.pack(fill="x", pady=(0, 10))
        self.prompt_input.insert("1.0", "Teach me an easy blues lick on the low E string\n\nMy experience: beginner to intermediate")
        
        # Context controls
        ctx_label = tk.Label(
            left,
            text="Your Level:",
            font=("Courier New", 10),
            fg=self.text_light,
            bg=self.panel_dark
        )
        ctx_label.pack(anchor="w")
        
        self.level_var = tk.StringVar(value="intermediate")
        levels = ["beginner", "intermediate", "advanced"]
        for level in levels:
            rb = tk.Radiobutton(
                left,
                text=level.title(),
                variable=self.level_var,
                value=level,
                bg=self.panel_dark,
                fg=self.text_light,
                selectcolor=self.accent_electric,
                activebackground=self.panel_dark,
                activeforeground=self.accent_electric
            )
            rb.pack(anchor="w")
        
        # Send button
        send_btn = tk.Button(
            left,
            text="🎸 GET LESSON",
            font=("Courier New", 11, "bold"),
            fg=self.bg_dark,
            bg=self.accent_electric,
            activebackground=self.text_light,
            padx=20,
            pady=10,
            command=self.fetch_lesson
        )
        send_btn.pack(fill="x", pady=(20, 0))
        
        self.status_label = tk.Label(
            left,
            text="Ready for a lesson",
            font=("Courier New", 9),
            fg=self.accent_electric,
            bg=self.panel_dark
        )
        self.status_label.pack(anchor="w", pady=(10, 0))

        # Right panel - Output
        right = tk.Frame(content, bg=self.panel_dark, padx=15, pady=15)
        right.pack(side="right", fill="both", expand=True, padx=(10, 0))
        
        output_label = tk.Label(
            right,
            text="🎵 LESSON BREAKDOWN",
            font=("Courier New", 11, "bold"),
            fg=self.accent_red,
            bg=self.panel_dark
        )
        output_label.pack(anchor="nw", pady=(0, 10))
        
        # Output text (scrollable)
        self.output_text = scrolledtext.ScrolledText(
            right,
            font=("Courier New", 9),
            bg="#2A2A2A",
            fg=self.accent_electric,
            state="disabled",
            wrap="word"
        )
        self.output_text.pack(fill="both", expand=True)
        
        # Configure tags for colored output
        self.output_text.tag_config("header", foreground=self.accent_red, font=("Courier New", 10, "bold"))
        self.output_text.tag_config("param", foreground=self.accent_electric, font=("Courier New", 9, "bold"))
        self.output_text.tag_config("value", foreground=self.text_light)

    def update_status(self, message: str, color: str = None):
        self.status_label.config(text=message, fg=color or self.accent_electric)
        self.root.update()

    def fetch_lesson(self):
        prompt = self.prompt_input.get("1.0", tk.END).strip()
        if not prompt:
            messagebox.showwarning("Input Error", "Enter what you want to learn")
            return

        self.output_text.config(state="normal")
        self.output_text.delete("1.0", tk.END)
        self.output_text.config(state="disabled")

        self.update_status("⚡ Calling Robotiar Wizard...", self.accent_electric)
        
        Thread(target=self._call_api, args=(prompt,), daemon=True).start()

    def _call_api(self, prompt: str):
        try:
            payload = {
                "prompt": prompt,
                "guitarContext": {
                    "instrument": "electric_guitar",
                    "skill_level": self.level_var.get(),
                    "equipment": "robotiar_led_frets"
                }
            }
            
            response = requests.post(
                f"{self.backend_url}/api/robotiar-wizard",
                json=payload,
                timeout=30
            )
            
            if response.status_code != 200:
                self.update_status(f"❌ Error: {response.status_code}", self.accent_red)
                self._display_error(response.text)
                return
            
            data = response.json()
            if not data.get("success"):
                self.update_status("❌ Wizard Error", self.accent_red)
                self._display_error(data.get("error", "Unknown error"))
                return
            
            lesson = data.get("robotiar", {})
            self._display_lesson(lesson)
            self.update_status("✓ Lesson ready! Check LED frets on Robotiar", self.accent_electric)
            
        except requests.exceptions.ConnectionError:
            self.update_status("❌ Cannot reach backend", self.accent_red)
            self._display_error("Is the server running on http://localhost:3000?")
        except Exception as e:
            self.update_status(f"❌ Error: {str(e)}", self.accent_red)
            self._display_error(str(e))

    def _display_lesson(self, lesson: dict):
        self.output_text.config(state="normal")
        self.output_text.delete("1.0", tk.END)
        
        output = ""
        
        # Speech/guidance
        if lesson.get("speech"):
            output += "🎤 INSTRUCTOR:\n"
            output += "-" * 70 + "\n"
            output += lesson["speech"] + "\n\n"
        
        # Exercise parameters
        if lesson.get("exercise"):
            ex = lesson["exercise"]
            output += "📝 EXERCISE PARAMETERS:\n"
            output += "-" * 70 + "\n"
            output += f"Title:           {ex.get('title', 'N/A')}\n"
            output += f"Description:     {ex.get('description', 'N/A')}\n"
            output += f"Frets:           {ex.get('fret_sequence', [])}\n"
            output += f"Strings:         {ex.get('string_sequence', [])}\n"
            output += f"Tempo (BPM):     {ex.get('tempo_bpm', 'N/A')}\n"
            output += f"Key:             {ex.get('key', 'N/A')}\n"
            output += f"Duration (sec):  {ex.get('duration_seconds', 'N/A')}\n"
            output += f"Focus Area:      {ex.get('focus_area', 'N/A')}\n"
            output += f"LED Pattern:     {ex.get('led_pattern', 'sequential')}\n\n"
        
        # Audio info
        if lesson.get("audio"):
            au = lesson["audio"]
            output += "🔊 AUDIO SETTINGS:\n"
            output += "-" * 70 + "\n"
            output += f"Play Style:      {au.get('play_style', 'clean')}\n"
            output += f"Backing Track:   {au.get('backing_track', 'none')}\n"
            output += f"Note Timing:     {au.get('note_durations_ms', [])}\n\n"
        
        # Encouragement
        if lesson.get("encouragement"):
            output += "💪 " + lesson["encouragement"] + "\n\n"
        
        # Full JSON for debugging
        output += "\n" + "=" * 70 + "\n"
        output += "📊 FULL LESSON DATA (JSON):\n"
        output += "=" * 70 + "\n"
        output += json.dumps(lesson, indent=2)
        
        self.output_text.insert("1.0", output)
        self.output_text.config(state="disabled")

    def _display_error(self, error_msg: str):
        self.output_text.config(state="normal")
        self.output_text.delete("1.0", tk.END)
        self.output_text.insert("1.0", f"❌ ERROR:\n{error_msg}")
        self.output_text.config(state="disabled")


if __name__ == "__main__":
    root = tk.Tk()
    app = RobotiarTeacherApp(root)
    root.mainloop()

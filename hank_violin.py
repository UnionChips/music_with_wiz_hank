import sys
import os
import json
import requests
from threading import Thread
import time

# ───────────────────────────────────────────────────────────────────────────────────
# --- HIERONYMUS PATH REPAIR ENGINE ---
# Manually forces Python 3.13 to locate its internal Tcl/Tk window-drawing assets
python_base = r"C:\Users\union_bit\AppData\Local\Programs\Python\Python313"
os.environ['TCL_LIBRARY'] = os.path.join(python_base, "tcl", "tcl8.6")
os.environ['TK_LIBRARY'] = os.path.join(python_base, "tcl", "tk8.6")
# ───────────────────────────────────────────────────────────────────────────────────

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox

class HieronymusApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Learn a Viotin Song with Hieronymus")
        self.root.geometry("1000x700")
        
        # Classy Starbucks Dark-Mode Palette
        self.bg_dark = "#1E1A17"
        self.panel_dark = "#2C2520"
        self.accent_gold = "#D4AF37"
        self.text_light = "#F5F5F0"
        self.hank_green = "#1ED760"
        self.error_red = "#E74C3C"
        
        self.root.configure(bg=self.bg_dark)
        self.backend_url = "http://localhost:3000"
        self.current_exercise = None
        self.setup_homepage()

    def setup_homepage(self):
        # Title
        title_label = tk.Label(
            self.root,
            text="LEARN A VIOTIN SONG WITH HIERONYMUS",
            font=("Helvetica", 20, "bold"),
            fg=self.accent_gold,
            bg=self.bg_dark
        )
        title_label.pack(pady=(20, 5))
        
        subtitle_label = tk.Label(
            self.root,
            text="Powered by Wiz Hank AI (AWS Bedrock Claude)",
            font=("Helvetica", 11, "italic"),
            fg=self.text_light,
            bg=self.bg_dark
        )
        subtitle_label.pack(pady=(0, 20))

        # Prompt input frame
        prompt_frame = tk.Frame(self.root, bg=self.panel_dark, padx=15, pady=15)
        prompt_frame.pack(fill="x", padx=20, pady=10)
        
        prompt_label = tk.Label(
            prompt_frame,
            text="Ask Wiz Hank something:",
            font=("Helvetica", 11, "bold"),
            fg=self.text_light,
            bg=self.panel_dark
        )
        prompt_label.pack(anchor="w", pady=(0, 8))
        
        self.prompt_input = tk.Entry(
            prompt_frame,
            font=("Helvetica", 11),
            bg="#3C3830",
            fg=self.text_light,
            insertbackground=self.accent_gold,
            width=80
        )
        self.prompt_input.pack(fill="x", pady=(0, 10))
        self.prompt_input.insert(0, "Teach me the intro to Stairway to Heaven on violin, starting slow")
        
        send_btn = tk.Button(
            prompt_frame,
            text="Ask Wiz Hank",
            font=("Helvetica", 11, "bold"),
            fg=self.bg_dark,
            bg=self.accent_gold,
            activebackground=self.text_light,
            padx=15,
            pady=8,
            command=self.ask_wiz_hank_ai
        )
        send_btn.pack(anchor="w", pady=(0, 10))
        
        # Status indicator
        self.status_label = tk.Label(
            prompt_frame,
            text="Ready to learn",
            font=("Helvetica", 9),
            fg=self.hank_green,
            bg=self.panel_dark
        )
        self.status_label.pack(anchor="w")

        # Response frame (scrollable)
        response_frame = tk.Frame(self.root, bg=self.panel_dark, padx=15, pady=15)
        response_frame.pack(fill="both", expand=True, padx=20, pady=10)
        
        response_label = tk.Label(
            response_frame,
            text="Wiz Hank's Response & Exercise Parameters:",
            font=("Helvetica", 11, "bold"),
            fg=self.accent_gold,
            bg=self.panel_dark
        )
        response_label.pack(anchor="nw", pady=(0, 10))
        
        # Scrolled text for response
        self.response_text = scrolledtext.ScrolledText(
            response_frame,
            font=("Courier", 10),
            bg="#3C3830",
            fg=self.text_light,
            height=20,
            state="disabled",
            wrap="word"
        )
        self.response_text.pack(fill="both", expand=True)

    def update_status(self, message, color="white"):
        self.status_label.config(text=message, fg=color)
        self.root.update()

    def ask_wiz_hank_ai(self):
        prompt = self.prompt_input.get().strip()
        if not prompt:
            messagebox.showwarning("Input Error", "Please enter a prompt for Wiz Hank")
            return

        # Clear previous response
        self.response_text.config(state="normal")
        self.response_text.delete("1.0", tk.END)
        self.response_text.config(state="disabled")

        # Show loading state
        self.update_status("🔄 Calling Wiz Hank AI...", self.hank_green)
        
        # Call AI in background thread to avoid UI freeze
        Thread(target=self._fetch_wiz_hank_response, args=(prompt,), daemon=True).start()

    def _fetch_wiz_hank_response(self, prompt):
        try:
            # Call backend API
            payload = {
                "prompt": prompt,
                "learnerContext": {
                    "instrument": "violin",
                    "skill_level": "beginner",
                    "focus": "melody accuracy"
                }
            }
            
            response = requests.post(
                f"{self.backend_url}/api/wiz-hank",
                json=payload,
                timeout=30
            )
            
            if response.status_code != 200:
                self.update_status(f"❌ Error: {response.status_code}", self.error_red)
                self._display_response(f"Error: {response.text}")
                return
            
            data = response.json()
            if not data.get("success"):
                self.update_status("❌ AI Response Error", self.error_red)
                self._display_response(f"Error: {data.get('error', 'Unknown error')}")
                return
            
            wiz_hank = data.get("wizHank", {})
            self._display_response(wiz_hank)
            self.update_status("✓ Wiz Hank ready to teach!", self.hank_green)
            
        except requests.exceptions.ConnectionError:
            self.update_status("❌ Cannot connect to backend", self.error_red)
            self._display_response("Connection Error: Make sure backend is running on http://localhost:3000")
        except Exception as e:
            self.update_status(f"❌ Error: {str(e)}", self.error_red)
            self._display_response(f"Exception: {str(e)}")

    def _display_response(self, wiz_hank_data):
        self.response_text.config(state="normal")
        self.response_text.delete("1.0", tk.END)
        
        if isinstance(wiz_hank_data, dict):
            # Format the structured response nicely
            output = ""
            
            # Speech from Wiz Hank
            if wiz_hank_data.get("speech"):
                output += "🎤 WIZ HANK SAYS:\n"
                output += "-" * 70 + "\n"
                output += wiz_hank_data["speech"] + "\n\n"
            
            # Exercise Parameters
            if wiz_hank_data.get("exercise"):
                ex = wiz_hank_data["exercise"]
                output += "📝 EXERCISE PARAMETERS:\n"
                output += "-" * 70 + "\n"
                output += f"Title:          {ex.get('title', 'N/A')}\n"
                output += f"Description:    {ex.get('description', 'N/A')}\n"
                output += f"Fingering:      {ex.get('fingering', 'N/A')}\n"
                output += f"Key:            {ex.get('key', 'N/A')}\n"
                output += f"Tempo (BPM):    {ex.get('tempo_bpm', 'N/A')}\n"
                output += f"Duration (bars):{ex.get('duration_bars', 'N/A')}\n"
                output += f"Focus Area:     {ex.get('focus_area', 'N/A')}\n\n"
            
            # Encouragement
            if wiz_hank_data.get("encouragement"):
                output += "💪 ENCOURAGEMENT:\n"
                output += "-" * 70 + "\n"
                output += wiz_hank_data["encouragement"] + "\n\n"
            
            # Raw JSON for debugging
            output += "\n📊 RAW JSON RESPONSE:\n"
            output += "-" * 70 + "\n"
            output += json.dumps(wiz_hank_data, indent=2)
            
            self.response_text.insert("1.0", output)
        else:
            # Error message
            self.response_text.insert("1.0", str(wiz_hank_data))
        
        self.response_text.config(state="disabled")

if __name__ == "__main__":
    root = tk.Tk()
    app = HieronymusApp(root)
    root.mainloop()

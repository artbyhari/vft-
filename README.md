# 🏋️ Virtual Fitness Trainer (VFT)

**Accessible, real-time workout guidance right in your browser.**  
Virtual Fitness Trainer (VFT) is an open-source, browser-based computer vision fitness app built with **MediaPipe Pose** and **OpenCV/Canvas**. It provides real-time exercise form tracking and rep counting with zero subscriptions, no proprietary hardware, and no heavy software installs—built for students and everyday athletes.

---

## ✨ Features

- **100% Browser-Based:** Runs locally using your webcam—no backend video uploads, preserving privacy.
- **Real-Time Pose Estimation:** Tracks key body landmarks smoothly on Canvas.
- **Form Feedback & Rep Counting:** Automated joint-angle calculations to count reps and flag incomplete form.
- **Lightweight & Free:** Static web stack (HTML/CSS/JS) ready for GitHub Pages, Netlify, or Vercel.

## 🛠️ Tech Stack

- **Pose Estimation:** [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker)
- **Rendering:** HTML5 Canvas / OpenCV.js
- **Frontend:** HTML, CSS, JavaScript
- **Testing:** *(Coming soon — Vitest/Jest with synthetic landmark fixtures)*

## 🚀 Quick Start

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/artbyhari/vft-.git](https://github.com/artbyhari/vft-.git)
   cd vft-

   vft/
├── .github/
│   └── workflows/
│       └── tests.yml          # CI for automated pose/rep logic tests
├── docs/
│   ├── architecture/          # Move g.mdj, level 0 dfd.mdj, folder structure.txt here
│   └── notebooks/             # Move MediaPipe Pose tutorial notebook & ipynb file.pdf here
├── public/
│   └── assets/                # Images, demo GIFs, icons
├── src/
│   ├── core/
│   │   ├── posePipeline.js    # MediaPipe Pose initialization & frame loop
│   │   ├── angles.js          # Joint angle math (normalized for body types/camera angles)
│   │   └── repCounter.js      # State-machine rep counter with hysteresis/smoothing
│   ├── exercises/
│   │   ├── pushups.js
│   │   ├── squats.js
│   │   ├── pullups.js         # Easy plugin pattern for contributors to add more
│   │   └── index.js
│   ├── ui/
│   │   ├── canvasRenderer.js  # Skeleton overlay & real-time form feedback
│   │   └── dashboard.js
│   ├── styles/
│   │   └── main.css
│   └── app.js
├── tests/
│   ├── angles.test.js         # Unit tests with mock landmark coordinates
│   └── repCounter.test.js
├── index.html
├── package.json
├── CONTRIBUTING.md
├── LICENSE                    # MIT License recommended
└── README.md

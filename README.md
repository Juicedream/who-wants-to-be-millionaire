# Who Wants to Be a Millionaire — Naira Edition (Next.js)

An interactive **Voice-Activated & Click-Enabled** game show web application built with Next.js, React, Tailwind CSS, Web Speech API, and Web Audio API.

## Key Features
1. **Contestant Random Number Search (`/`):**
   - Click the **Search** button (or say *"Search"*) to run a dramatic number animation selecting a random contestant number within the range configured by the administrator (e.g., `1 – 125`).
   - Once the number is boldly displayed on screen, use the **Search Again** or **Enter Name** buttons to proceed to entering the contestant's name.
2. **Dual Control: Host Voice Commands & Mouse Clicks:**
   - **Lock Option (Yellow Highlight):** *"Computer, lock option A / B / C / D"* (can switch freely between options before confirming).
   - **Final Answer (Green Highlight & Verification):** *"Final answer A / B / C / D"* (or *"Final answer"*).
   - **Next / Walk Away:** *"Continue"* / *"Next question"* or *"Walk away"*.
3. **3 Authentic Lifelines with Confirmation Modals:**
   - **50:50 (*"Computer, remove two options"*):** Removes two distant options and leaves only the actual answer and one close/plausible option.
   - **Phone a Friend (*"Friend is being called"* / *"Calling in progress"*):** Launches a **1 minute 10 seconds (`01:10`)** countdown timer.
   - **Audience & System AI Vote (*"Audience vote"*):** Displays a live **QR Code** linking to `/vote?session=...` alongside automatic System AI voting, then displays a **Bar Graph** for **20 seconds**.
4. **Restricted Admin Control Center (`/admin`):**
   - Protected by private administrator credentials.
   - Configure the highest prize money, the random contestant search range (e.g. `1 – 125`), custom topics, and AI question generation.

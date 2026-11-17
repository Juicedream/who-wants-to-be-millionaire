# Who Wants to Be a Millionaire — Naira Edition (Next.js)

An interactive **Voice-Activated & Click-Enabled** game show web application built with Next.js, React, Tailwind CSS, Web Speech API, and Web Audio API.

## Key Features
1. **Contestant Voice/Keypad Login (`/`):**
   - Host speaks a random contestant ID number starting with `0` (e.g. `0 0 6`, `0 1 3`, `0 1 0 0`) and it types out live on screen and automatically logs in.
   - Prompts for the Contestant's Name (via voice or keyboard) so it populates across the game, leaderboard, and the giant winner's check.
2. **Dual Control: Host Voice Commands & Mouse Clicks:**
   - **Lock Option (Yellow Highlight):** *"Computer, lock option A / B / C / D"* (can switch freely between options before confirming).
   - **Final Answer (Green Highlight & Verification):** *"Final answer A / B / C / D"* (or *"Final answer"*).
   - **Next / Walk Away:** *"Continue"* / *"Next question"* or *"Walk away"*.
3. **3 Authentic Lifelines (Single-Use per Contestant):**
   - **50:50 (*"Computer, remove two options"*):** Removes two distant options and leaves only the actual answer and one close/plausible option.
   - **Phone a Friend (*"Friend is being called"* / *"Calling in progress"*):** Automatically launches a **1 minute 10 seconds (`01:10`)** countdown timer.
   - **Audience Vote (*"Audience vote"*):** Displays a live **QR Code** linking to `/vote?session=...` for audience members to scan and vote once, then displays a live **Bar Graph** for **20 seconds**.
4. **Admin Control Center (`/admin`):**
   - **Hardcoded Credentials:** Username: `admin` | Password: `millionaire2026`
   - **Reusable Prize Money:** Change the top jackpot prize from `₦10,000` to `₦100`, `₦100,000`, `₦1,000,000`, or any custom value.
   - **AI Question Generator:** Generates 10 progressive difficulty questions across **Gospel & Bible**, **General Knowledge**, **Nigeria**, **Art**, **Science**, **Technology**, **Economics**, and **Mathematics** (via Google Gemini API key or the built-in Smart Procedural AI Generator).
# who-wants-to-be-millionaire

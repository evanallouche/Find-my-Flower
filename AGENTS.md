# Repository Guidelines

## Product and Sources

Find My Flower (איפה הפרח?) is an introductory web development course project. It helps families and friends of flight cadets understand the three-year course, see completed and upcoming stages, and exchange practical tips. Use the local Part A specification (`Recource/חלק א' - אפיון.pdf`) for product behavior and wireframes. Use the Part B frontend rubric and the HTML, CSS, and JavaScript slides in the workspace's `Course Recources/` folder for implementation. The résumé and personal-site exercises have separate requirements.

## Course Scope and Code Defense

Use only techniques and tools taught in the course presentations or explicitly permitted by the project instructions. Prefer straightforward implementations that a student in an introductory web course can explain. For example, use named functions and the DOM event listeners covered in class for quiz interactions. Every team member must be able to explain, test, and modify the submitted code during the project defense, including code written with AI assistance.

## Planned User Flow

- `html/index.html` introduces the service and offers username/password registration and sign-in. Prompt signed-out users to authenticate before starting. Send returning users with a saved assessment to their map.
- `html/quiz.html` shows one question at a time with progress and branches on previous answers. Collect the intake if known, enlistment month and year, track if known, and recent milestones. Reject future dates and dates over three years old with an inline Hebrew error. For conflicting dates and milestones, let users correct their answers or proceed with an estimate.
- `html/map.html` shows elapsed time, track, and six clickable stages (מכין, בסיסי, ראשוני, מבואות, מסלולים, מתקדם). Mark completed stages with green checks and the current stage with a pin. Open the selected stage in `stage.html`, which explains it in plain Hebrew and offers community tip cards and a tip form. `about.html` provides project context.
- For Part B, mock responses as needed and render results dynamically. Part C adds server-side validation and assessment, saved user progress, and database-backed stage content and tips.

## Part B Implementation

- Keep at least four linked, semantic HTML pages with consistent navigation, labeled forms, buttons for actions, and links for navigation. Preserve UTF-8 Hebrew and `lang="he" dir="rtl"`.
- Use external CSS in `css/style.css` and external JavaScript in `js/`. Keep shared behavior in `main.js` and page behavior in the corresponding scripts. Match four-space indentation, use descriptive names and focused functions, and avoid unnecessary duplication. Bootstrap and tools taught in class are allowed. Contributors must understand the classes and code they use.
- Implement at least two meaningful JavaScript interactions beyond navigation. Use event listeners and update the DOM in response to at least one user action. Include a form for the core service, validate by input type, and show clear errors, success feedback, and a dynamic result.
- Follow the specification's David typography, air-force blues, light-gray backgrounds, and rounded cards. Use a horizontal timeline on desktop and a compact timeline with details below on mobile. Provide touch-friendly controls and a collapsible mobile menu. Use animation when it improves feedback.

## Preview, Testing, and Submission

Run `python -m http.server 8000` from the repository and open `http://localhost:8000/html/index.html`. Check navigation and layouts on desktop and mobile. Record expected and actual results for three cases covering success, invalid input, and an edge case. Fix failures or document those that remain.

Submit a ZIP of the frontend and a short PDF with run instructions, test results, significant deviations from Part A, and an explanation of one JavaScript component covering its purpose, inputs, UI effects, and unexpected inputs. AI assistance is allowed. Describe one use and how you verified it.

# Saigo City content inventory

The supplied one-page résumé is the primary source for the original four exhibits. The owner supplied a later project brief for four additions: Nitpick, ActionLens, CloudQuest and MTEA. The seven links in the owner's message supply the public contact destinations. The PDF adds a Kaggle profile, three project repositories, one hosted project, and three credential documents. These destinations are recorded in `src/content.ts`.

## Professional profile

| Topic | Supported content |
| --- | --- |
| Identity | Saigovardhan Sasanapuri, Pune, India. The owner supplied a public email address. |
| Education | B.Tech, Computer Science, Vellore Institute of Technology, Chennai. September 2022 to July 2026. CGPA 9.02. The résumé summary uses “undergraduate” while the education entry gives a July 2026 end date. The owner's indexed LinkedIn convocation post also describes graduating. |
| Connex AI | AI Product Designer & Frontend Developer Intern. Remote, USA. September 2025 to December 2026, as confirmed by Saigovardhan. Designed 50+ healthcare web and mobile screens, wireframes and prototypes in Figma. Supplied reusable components and specifications to frontend developers. |
| ThinkSmart Systems Pvt. Ltd. | Software Developer Intern, Pune, onsite, May–June 2025. C#, ASP.NET Core, REST, MVC and SQL Server. Work covered normalized schemas, query optimization, debugging, testing and deployment of backend features. |
| Languages and data | SQL, C++, Java, Python, C#, Pandas, NumPy, Power BI, Excel, Matplotlib, Seaborn and statistics. |
| ML, databases and tools | Scikit-learn, OpenCV, YOLOv8, NLP, OCR, Whisper, spaCy, SQL Server, MongoDB, Jupyter Notebook, ASP.NET, AWS, Flask, Git, Azure AI and Figma. |
| Credentials | Microsoft Azure AI Engineer Associate (AI-102) is the professional certification. The Udemy bootcamp is a course. The JPMorgan Chase Forage item is a job simulation. AI-102 renewal status is unknown. |
| Awards and events | Top five of 70+ teams at Mission: Data Impossible (IEEE Society, ML and cryptography); fourth of 30+ teams at a UI/UX Designathon for a Figma bus-reservation solution; built and deployed an encrypted hospital file-transfer system at Medi-Thon 2024. |
| Evolution mode | Use 2022 enrolment, 2024 Medi-Thon, 2025 internships and 2026 degree completion. The résumé supplies no dated milestone for 2023. Individual projects and credentials have no dates in the PDF. |

## Project evidence

| Exhibit | Confirmed features and technology | Supporting destination | Evidence to add later |
| --- | --- | --- | --- |
| TrafficAI | YOLOv8, OpenCV, OCR, Python. Three rider violations, challan generation and an admin dashboard. | [Project repository](https://github.com/saigovardhan1304/TrafficAI--Real-Time-AI-Traffic-Monitoring-Challan-System) | Evaluation split, classwise results, plate-reading benchmark and owner-supplied screenshots. |
| ClarityCoach | Whisper, spaCy, NLP, Flask, Python. Transcription, grammar and fluency checks, TTS and interactive evaluation. | [Project repository](https://github.com/saigovardhan1304/Clarity-Coach/tree/main) | Exact scoring method, evaluation protocol and sample interface. |
| WhatsApp Conversation Analyzer | Python, Streamlit. Sentiment and engagement analysis and interactive trend charts. | [Streamlit deployment listed in the résumé](https://whatsappconvoanalyser.streamlit.app/) | Source repository, example dashboard with synthetic data and privacy policy. |
| Tuition Classes Management System | C#, .NET, SQL Server. REST APIs for students, courses, attendance and fees. | [Project repository](https://github.com/saigovardhan1304/Tuition-Classes) | Verified schema diagram, screenshots and deployment if one exists. |

The architecture diagrams are functional summaries grounded in the résumé. Suggested tests and evaluation ideas in the case studies are prospective. The résumé supplies no numerical model benchmarks, traffic volumes or deployment latency measurements. The case studies carry no inferred benchmark numbers. The ThinkSmart entry describes normalized schemas and MVC. The separate tuition project entry verifies SQL Server and REST. Confirm an implementation detail in the repository before attributing it to both.

## Owner-supplied project additions · December 2026

The descriptions, implementation scope and repository destinations below come from the owner's update. ActionLens is the featured exhibit.

| Exhibit | Current implementation | Scope and availability |
| --- | --- | --- |
| [ActionLens](https://github.com/saigovardhan1304/ActionLens-ICT) | A local prototype evaluates six simulated agent tools against editable JSON/YAML policies. The dashboard includes risk findings, human approvals, case history and a verifiable audit trail. JavaScript, Node.js, HTML/CSS and SQLite. | The tools simulate file read/write, shell, HTTP, database query and email. The prototype illustrates the workflow and has no integration protecting real agent actions. |
| [Nitpick](https://github.com/saigovardhan1304/Nitpick-A-github-bug-reviewer) | Dashboard and CLI share an offline review engine. Diff parsing maps findings to changed lines in unified diffs and public GitHub pull requests. Checks cover likely bugs, security, style, performance and missing test changes. Includes suggested fixes, secret redaction and a rate-limited public demo. Python 3.12, FastAPI, httpx, SQLite, PyYAML, HTML, CSS, JavaScript, pytest and Ruff. | GitHub App automation and live AI reviews are planned. The owner supplied the repository URL only. |
| [CloudQuest — AWS SAA Academy](https://github.com/saigovardhan1304/AWS-SAA-C03-Interactive-learning-website) | SAA-C03 lessons, networking lab, architecture canvas, timed practice exams, offline study and browser progress tracking. JavaScript, HTML, CSS, Node.js and SQLite. | The owner described a guest-access Vercel demo and SQLite-backed accounts for the local installation. The owner also supplied the [guest demo URL](https://cloudquest-aws-saa-c03.vercel.app/). |
| [Modified Tiny Encryption Algorithm (MTEA)](https://github.com/saigovardhan1304/MPMC-Modified-TEA-Encryption-Algorithm-Project) | A customized TEA implementation in C for symmetric encryption and decryption. The exercise demonstrates bitwise operations, lightweight cryptography and algorithm customization. | The owner supplied no independent cryptographic evaluation or security assurance. |

## External link checks

The author supplied the following destinations. Direct retrieval was unavailable for GitHub, raw GitHub README files, the linked Streamlit demo, the prior Vercel portfolio, LeetCode, Codeforces, CodeChef, Kaggle and the three Google Drive credential documents during this build. The source review therefore cannot establish repository contents, live availability, coding-platform rankings, renewal dates or media rights. The links themselves match the owner’s message or the PDF annotations. Screenshots and video were unprovided. Public LinkedIn search exposed an indexed graduation post, although access to the full profile was restricted. [Public profile](https://www.linkedin.com/in/saigovardhan-sasanapuri-8ab02b256/)

## Maintaining accuracy

Update the résumé and structured content together. Verify the current Connex end date, credential status and live demo when refreshing the portfolio. Add a screenshot to a project only when its provenance and usage rights are known. Introduce a performance number only with the measured task, units and evaluation context. Preserve exact project and credential destinations in `src/content.ts`.

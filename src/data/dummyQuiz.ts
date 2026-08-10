import type { Question } from "@/src/types/assessment";

export const dummyQuestions: Question[] = [
    {
        id: 1,
        type: "single",
        questionText: "What does a web browser use a Domain Name System (DNS) server for?",
        choices: [
            {
                id: "A",
                label: "A",
                text: "To scan the computer for viruses"
            },
            {
                id: "B",
                label: "B",
                text: "To convert a human-readable website URL into an IP address"
            },
            {
                id: "C",
                label: "C",
                text: "To store user's saved passwords"
            },
            {
                id: "D",
                label: "D",
                text: "To name every domain"
            }
        ],
        correctAnswers: ["B"]
    },
    {
        id: 2,
        type: "multiple",
        questionText: "Which of the following are used to build standard web pages? (Select all that apply)",
        choices: [
            {
                id: "A",
                label: "A",
                text: "HTML"
            },
            {
                id: "B",
                label: "B",
                text: "CSS"
            },
            {
                id: "C",
                label: "C",
                text: "SQL"
            },
            {
                id: "D",
                label: "D",
                text: "JavaScript"
            }
        ],
        correctAnswers: ["A", "B", "D"]
    },
    {
        id: 3,
        type: "blank",
        questionText: "The secure version of the protocol used to transfer data over the web, which encrypts traffic and displays a padlock icon in the browser address bar, is known as (_____)",
        correctAnswers: ["HTTPS"]
    },
    {
        id: 4,
        type: "true_false",
        questionText: "Web cookies are small text files stored on your computer by websites to remember information about your session or preferences.",
        choices: [
            {
                id: "A",
                label: "A",
                text: "True"
            },
            {
                id: "B",
                label: "B",
                text: "False"
            }
        ],
        correctAnswers: ["A"]
    },
    {
        id: 5,
        type: "ranking",
        questionText: "Rank the following based on their primary role in web development, from smallest (1) to largest (4):",
        choices: [
            { id: "1", label: "1", text: "Kilobyte (kB)" },
            { id: "2", label: "2", text: "Megabyte (MB)" },
            { id: "3", label: "3", text: "Gigabyte (GB)" },
            { id: "4", label: "4", text: "Terabyte (TB)" }
        ],
        rankingItems: [
            "Kilobyte (kB)",
            "Megabyte (MB)",
            "Gigabyte (GB)",
            "Terabyte (TB)"
        ],
    }
]
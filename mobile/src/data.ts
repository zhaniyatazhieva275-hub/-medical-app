export interface HomeDoctor {
    id: string;
    experience: number;
    focus: string;
    name: string;
    specialty: string;
    gender: "Male" | "Female";
    avatar: string;
    rating: string;
}
export const homeDoctors: HomeDoctor[] = [
    {
        id: "olivia",
        experience: 20,
        focus: "Skin care and the relationship between hormones and skin.",
        name: "Dr. Olivia Turner, M.D.",
        specialty: "Dermato-Endocrinology",
        gender: "Female",
        avatar: "olivia.webp",
        rating: "5.0",
    },
    {
        id: "alex",
        experience: 15,
        focus: "Genetics and research into inherited skin conditions.",
        name: "Dr. Alexander Bennett, Ph.D.",
        specialty: "Dermato-Genetics",
        gender: "Male",
        avatar: "alex.webp",
        rating: "4.5",
    },
    {
        id: "sophia",
        experience: 12,
        focus: "Cosmetic dermatology and skin-related biomaterials research.",
        name: "Dr. Sophia Martinez, Ph.D.",
        specialty: "Cosmetic Bioengineering",
        gender: "Female",
        avatar: "sophia.webp",
        rating: "5.0",
    },
    {
        id: "michael",
        experience: 18,
        focus: "Sun-related skin changes and preventive skin care.",
        name: "Dr. Michael Davidson, M.D.",
        specialty: "Solar Dermatology",
        gender: "Male",
        avatar: "michael.webp",
        rating: "4.8",
    },
];
interface HelpEntry {
    category: string;
    question: string;
    answer: string;
}
export const helpEntries: HelpEntry[] = [
    { category: "General", question: "What is medical-app?", answer: "An educational student project demonstrating an appointment and account interface. All doctors and services are fictional." },
    { category: "General", question: "How do I edit my profile?", answer: "Open My Profile, select Profile, edit your fictional details and select Update Profile." },
    { category: "General", question: "How do I change my password?", answer: "Open Settings and Password Manager. Enter the current demo password and a new password. Other sessions are signed out." },
    { category: "Services", question: "How do I book an appointment?", answer: "Choose a doctor, open Schedule, pick a date and free time, and confirm with fictional patient details." },
    { category: "Services", question: "Can I cancel an appointment?", answer: "Open All Appointments, select an upcoming booking, open Details, and confirm Cancel Appointment." },
    { category: "Services", question: "Are payments real?", answer: "No. Demo payments only save a simulated receipt. No money is charged and no card or bank details are requested." },
    { category: "Services", question: "Can I contact a real doctor?", answer: "No. All chat replies are automated demonstration messages. Contact a qualified healthcare professional for real medical concerns." },
    { category: "General", question: "How do I delete my demo account?", answer: "Open Settings and Delete Account. Confirm your current password and type DELETE. The demo account and its linked records are removed." },
];

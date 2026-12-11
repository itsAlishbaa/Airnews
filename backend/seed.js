require("dotenv").config();
const mongoose = require("mongoose");
const Post = require("./models/Post");

const campusDemoPosts = [
    {
        "id": 1,
        "type": "news",
        "heading": "Air University Kharian Campus (AUKC) Announces Fall 2026 Final Examination Schedule",
        "subHeading": "Controller of Examinations releases official datesheet for all AUKC departments at Kharian Campus",
        "description": "The Controller of Examinations at Air University Kharian Campus (AUKC) has officially published the Fall 2026 Final Examination datesheet across the Faculty of Computing & Cyber Security, Faculty of Management Sciences, and Faculty of Social Sciences.\n\nStudents are advised to download their digitally signed Admit Cards from the AU Student Portal and clear any pending library or accounts dues at the Kharian Admin Block prior to exam week.",
        "image": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
        "category": "education",
        "isTrending": true,
        "isLocal": true,
        "likes": 84,
        "comments": [
            "Admit cards AUKC portal par live ho gaye hain!",
            "Best of luck everyone at Kharian Campus!",
            "idk",
            {
                "name": "Alishba Qadeer",
                "email": "247301@students.au.edu.pk",
                "picture": "https://lh3.googleusercontent.com/a/ACg8ocKFw7w72crmcFrXbMdh4M8UAxAO8VD68aInVRkXPLEaATxCTw=s96-c",
                "text": "kjk"
            }
        ],
        "uploadedDate": "2026-12-06",
        "uploadedTime": "09:30",
        "day": "Sunday",
        "status": "active"
    },
    {
        "id": 2,
        "type": "news",
        "heading": "NASTP Kharian & AUKC AI Research Lab Opens for Final Year Projects",
        "subHeading": "State-of-the-art High-Performance Computing & Embedded Security Lab inaugurated at Kharian Campus",
        "description": "Air University Kharian Campus in collaboration with the National Aerospace Science & Technology Park (NASTP) Kharian Complex has inaugurated its new AI & Embedded System Security Lab. Equipped with GPU compute workstations and IoT testbeds, the facility supports Final Year Projects and applied research for BSCS, BSAI, and Cyber Security students.",
        "image": "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80",
        "category": "technology",
        "isTrending": true,
        "isLocal": true,
        "likes": 112,
        "comments": [
            "Proud moment for AUKC students!",
            "NASTP Kharian ke saath FYP karne ki zabardast opportunity hai."
        ],
        "uploadedDate": "2026-12-05",
        "uploadedTime": "14:15",
        "day": "Saturday",
        "status": "active"
    },
    {
        "id": 3,
        "type": "blog",
        "heading": "AUKC Computing Society Hosts 'Kharian TechFest & Coding Marathon 2026'",
        "subHeading": "Students from Kharian, Gujrat, and Jhelum compete in AI, Cybersecurity, and Web challenges",
        "description": "The Air University Kharian Computing & Innovation Society successfully organized Kharian TechFest 2026 at the AUKC Main Auditorium. Student teams built real-world solutions in healthcare AI, smart agriculture, and fintech, competing for cash prizes and software house internships.",
        "image": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
        "category": "events",
        "isTrending": true,
        "isLocal": true,
        "likes": 96,
        "comments": [
            "Cybersecurity CTF round sab se best tha!"
        ],
        "uploadedDate": "2026-12-04",
        "uploadedTime": "16:00",
        "day": "Friday",
        "status": "active"
    },
    {
        "id": 4,
        "type": "news",
        "heading": "HEC Need-Based & AUKC Merit Scholarships Open for Spring",
        "subHeading": "Kharian Campus Financial Aid Office invites applications with 100% tuition fee waivers for top GPA holders",
        "description": "Applications are now open for the Spring session HEC Need-Based, Ehsaas, and AU Dean's Merit Scholarships at Air University Kharian Campus. Deserving students must submit attested income documents and previous semester transcripts at the AUKC Student Facilitation Center before December 20, 2026.",
        "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
        "category": "scholarships",
        "isTrending": true,
        "isLocal": true,
        "likes": 143,
        "comments": [
            "Form AUKC Admin Block Facilitation Center se mil raha hai."
        ],
        "uploadedDate": "2026-12-03",
        "uploadedTime": "11:00",
        "day": "Thursday",
        "status": "active"
    },
    {
        "id": 5,
        "type": "blog",
        "heading": "AUKC Inter-Departmental Sports Gala 2026: Computing vs Management Sciences Final",
        "subHeading": "Thrilling last-over finish at Air University Kharian Sports Ground draws record student crowd",
        "description": "In an electrifying finale of the AUKC Inter-Departmental Sports Gala, Faculty of Computing & Cyber Security clinched the trophy by 4 wickets against Management Sciences. Badminton, Futsal, and Table Tennis medals were also distributed at Kharian Campus.",
        "image": "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80",
        "category": "sports",
        "isTrending": false,
        "isLocal": true,
        "likes": 78,
        "comments": [
            "Kya match tha last over mein!"
        ],
        "uploadedDate": "2026-12-02",
        "uploadedTime": "17:30",
        "day": "Wednesday",
        "status": "active"
    },
    {
        "id": 6,
        "type": "news",
        "heading": "Updated Winter Shuttle Bus Timings for Kharian Cantt, Gujrat, Jhelum & Lalamusa",
        "subHeading": "AUKC Transport Office issues revised morning pick-up schedule along GT Road routes",
        "description": "Keeping in view winter morning fog, the Air University Kharian Campus Transport Office has updated shuttle departure times by 10 minutes across Kharian Cantt, Lalamusa, Gujrat, Sara-i-Alamgir, and Jhelum routes. Evening buses will depart strictly at 04:15 PM from AUKC Main Gate.",
        "image": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
        "category": "campus",
        "isTrending": false,
        "isLocal": true,
        "likes": 65,
        "comments": [
            "Gujrat aur Jhelum route timing update share karne ka shukriya!"
        ],
        "uploadedDate": "2026-12-01",
        "uploadedTime": "08:45",
        "day": "Tuesday",
        "status": "active"
    },
    {
        "id": 7,
        "type": "blog",
        "heading": "Inside AUKC Student Startup & Innovation Cohort at NASTP Kharian",
        "subHeading": "Student-led SaaS and AgriTech startups pitch at Air University Kharian Demo Day",
        "description": "The Business Incubation & Innovation Cell at Air University Kharian Campus hosted its Demo Day where student founders pitched to tech mentors and investors. Three AUKC teams received seed mentorship and workspace support at NASTP Kharian.",
        "image": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
        "category": "business",
        "isTrending": false,
        "isLocal": true,
        "likes": 54,
        "comments": [],
        "uploadedDate": "2026-11-30",
        "uploadedTime": "13:20",
        "day": "Monday",
        "status": "active"
    },
    {
        "id": 8,
        "type": "news",
        "heading": "AUKC Central Library Announces Extended Reading Hall Hours During Exam Weeks",
        "subHeading": "Digital IEEE/ACM journals and quiet study rooms available until 9:00 PM with AUKC Card",
        "description": "To support students preparing for semester finals at Air University Kharian Campus, the AUKC Library has extended reading hall hours from December 10 to December 24. High-speed Wi-Fi, HEC Digital Library access, and group discussion rooms are open for all students.",
        "image": "https://images.unsplash.com/photo-1521587760476-6c12a4b04016?auto=format&fit=crop&w=1200&q=80",
        "category": "education",
        "isTrending": false,
        "isLocal": true,
        "likes": 129,
        "comments": [
            "Best decision by AUKC library management!"
        ],
        "uploadedDate": "2026-11-29",
        "uploadedTime": "10:15",
        "day": "Sunday",
        "status": "active"
    },
    {
        "id": 9,
        "type": "blog",
        "heading": "NCSA Kharian Chapter Conducts Cybersecurity & Digital Forensics Workshop at AUKC",
        "subHeading": "Students trained in ethical hacking, malware analysis, and cloud defense",
        "description": "The National Cyber Security Academy (NCSA) Kharian Chapter at Air University Kharian Campus hosted a full-day hands-on workshop featuring industry red-team leads. Over 180 students from Cyber Forensics & Security participated in live vulnerability assessments.",
        "image": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80",
        "category": "technology",
        "isTrending": false,
        "isLocal": true,
        "likes": 61,
        "comments": [],
        "uploadedDate": "2026-11-28",
        "uploadedTime": "15:00",
        "day": "Saturday",
        "status": "active"
    },
    {
        "id": 10,
        "type": "news",
        "heading": "Annual Blood Donation & Free Medical Camp Organized by AUKC Welfare Society",
        "subHeading": "Over 150 blood bags collected at Air University Kharian Campus",
        "description": "Air University Kharian Campus Students Welfare Society organized a mega blood donation drive and free medical screening camp near the AUKC Cafeteria. Faculty members and students actively participated in the humanitarian cause.",
        "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
        "category": "campus",
        "isTrending": false,
        "isLocal": true,
        "likes": 88,
        "comments": [],
        "uploadedDate": "2026-11-27",
        "uploadedTime": "12:10",
        "day": "Friday",
        "status": "active"
    },
    {
        "id": 11,
        "type": "blog",
        "heading": "AUKC Career Fair 2026: Top Tech & Aviation Firms Visit Kharian Campus",
        "subHeading": "On-spot interviews for Software Engineers, Cyber Analysts, and Aviation Management Trainees",
        "description": "The AUKC Placement Office has confirmed participation from leading tech and aviation organizations at Air University Kharian Campus. Final-year students should bring multiple printed CVs and portfolio links.",
        "image": "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
        "category": "business",
        "isTrending": true,
        "isLocal": true,
        "likes": 152,
        "comments": [
            "CV review session kab hai AUKC mein?"
        ],
        "uploadedDate": "2026-11-26",
        "uploadedTime": "11:40",
        "day": "Thursday",
        "status": "active"
    },
    {
        "id": 12,
        "type": "news",
        "heading": "Spring 2027 Undergraduate Admissions Open at Air University Kharian Campus",
        "subHeading": "Apply online for BSCS, BSAI, Cyber Security, Software Engineering, BBA & Aviation Management",
        "description": "Air University Kharian Campus (AUKC) has opened admissions for the Spring 2027 intake. AU-CBT entry test schedules for Kharian Center and merit calculation formulas are available on the official admissions portal.",
        "image": "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
        "category": "education",
        "isTrending": false,
        "isLocal": true,
        "likes": 73,
        "comments": [],
        "uploadedDate": "2026-11-25",
        "uploadedTime": "09:00",
        "day": "Wednesday",
        "status": "active"
    },
    {
        "id": 13,
        "type": "news",
        "heading": "Air Hackathon",
        "subHeading": "Hackathon is gonna happenghhg....",
        "description": "hacakthon is gonna happen  in this week do register yourselfg",
        "image": "/images/1796801416855-483347975.jpg",
        "category": "events",
        "isTrending": true,
        "isLocal": true,
        "likes": 1,
        "comments": [],
        "uploadedDate": "2026-12-08",
        "uploadedTime": "10:38",
        "day": "Monday",
        "status": "active"
    }
];

async function seedDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        await Post.deleteMany({});
        await Post.insertMany(campusDemoPosts);
        console.log("✅ " + campusDemoPosts.length + " Air University Posts successfully seeded into MongoDB!");
        process.exit();
    } catch (err) {
        console.error("❌ Error seeding database:", err);
        process.exit(1);
    }
}

seedDB();

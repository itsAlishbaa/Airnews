require("dotenv").config();
const mongoose = require("mongoose");
const Post = require("./models/Post");

const campusDemoPosts = [
    {
        "id": 1,
        "type": "news",
        "heading": "Air University Announces Fall 2026 Final Examination Schedule",
        "subHeading": "Controller of Examinations releases official datesheet for Islamabad, Kamra, and Multan campuses",
        "description": "The Controller of Examinations at Air University has officially published the Fall 2026 Final Examination datesheet across all undergraduate and graduate faculties including Computing, Engineering, and Management Sciences.\n\nStudents are advised to download their digitally signed Admit Cards from the AU Student Portal and clear any pending library or accounts dues prior to exam week.",
        "image": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
        "category": "education",
        "isTrending": true,
        "isLocal": true,
        "likes": 84,
        "comments": [
            "Admit cards portal par live ho gaye hain!",
            "Best of luck everyone!"
        ],
        "uploadedDate": "2026-12-06",
        "uploadedTime": "09:30",
        "day": "Sunday",
        "status": "active"
    },
    {
        "id": 2,
        "type": "news",
        "heading": "Air University Aerospace & AI Research Center Inaugurated",
        "subHeading": "State-of-the-art Autonomous Drones and High-Performance Computing Lab opens at Main Campus",
        "description": "Air University has inaugurated its new Aerospace & Artificial Intelligence Research Center at the E-9 Islamabad Campus. Equipped with GPU compute clusters and flight simulation wind tunnels, the facility will support final-year projects and funded research in avionics and machine vision.",
        "image": "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80",
        "category": "technology",
        "isTrending": true,
        "isLocal": true,
        "likes": 112,
        "comments": [
            "Proud moment for AU students!",
            "CS aur Avionics students ke liye zabardast opportunity hai."
        ],
        "uploadedDate": "2026-12-05",
        "uploadedTime": "14:15",
        "day": "Saturday",
        "status": "active"
    },
    {
        "id": 3,
        "type": "blog",
        "heading": "AU Computing Society Hosts 36-Hour National Hackathon 'AirTech 2026'",
        "subHeading": "Over 450 students from 25 universities compete in AI, Cybersecurity, and Full-Stack challenges",
        "description": "The Air University Computing & Innovation Society successfully organized AirTech 2026 at the Main Auditorium. Teams built real-world solutions in healthcare AI, climate resilience, and fintech, competing for PKR 300,000 in cash prizes and direct software house placements.",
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
        "heading": "HEC Need-Based & Air University Merit Scholarships Open for Spring",
        "subHeading": "Financial Aid Office invites applications with 100% tuition fee waivers for top GPA holders",
        "description": "Applications are now open for the Spring session HEC Need-Based, Ehsaas, and AU Dean's Merit Scholarships. Deserving students must submit attested income documents and previous semester transcripts at the Student Facilitation Center before December 20, 2026.",
        "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
        "category": "scholarships",
        "isTrending": true,
        "isLocal": true,
        "likes": 143,
        "comments": [
            "Form Admin Block Room 104 se mil raha hai."
        ],
        "uploadedDate": "2026-12-03",
        "uploadedTime": "11:00",
        "day": "Thursday",
        "status": "active"
    },
    {
        "id": 5,
        "type": "blog",
        "heading": "Inter-Departmental Sports Gala 2026: CS vs Avionics Cricket Final",
        "subHeading": "Thrilling last-over finish at Air University Sports Complex draws record student crowd",
        "description": "In an electrifying finale of the AU Inter-Departmental Sports Gala, Department of Computer Science clinched the trophy by 4 wickets against Avionics Engineering. Badminton, Futsal, and Table Tennis medals were also distributed by the Director Student Affairs.",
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
        "heading": "Updated Winter Shuttle & Metro Feeder Bus Timings for Islamabad & Rawalpindi",
        "subHeading": "Transport Office issues revised morning pick-up schedule from Saddar, Faizabad, and G-11",
        "description": "Keeping in view winter morning visibility, the AU Transport Directorate has updated shuttle departure times by 10 minutes across all Rawalpindi and Islamabad routes. Evening buses will depart strictly at 04:15 PM and 05:30 PM from Gate 2.",
        "image": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
        "category": "campus",
        "isTrending": false,
        "isLocal": true,
        "likes": 65,
        "comments": [
            "Route 4 timing update share karne ka shukriya!"
        ],
        "uploadedDate": "2026-12-01",
        "uploadedTime": "08:45",
        "day": "Tuesday",
        "status": "active"
    },
    {
        "id": 7,
        "type": "blog",
        "heading": "Inside Air University's Student Startup Incubation Cohort",
        "subHeading": "Seven student-led SaaS and AgriTech startups secure seed funding at AU BIC Demo Day",
        "description": "The Business Incubation Center (BIC) at Air University hosted its annual Demo Day where student founders pitched to angel investors from Islamabad and Lahore. Three teams received immediate pre-seed grants and workspace support.",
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
        "heading": "Central Library Announces 24/7 Reading Hall Access During Exam Weeks",
        "subHeading": "Digital IEEE/ACM journals and quiet study pods available round the clock with AU Card",
        "description": "To support students preparing for finals, the AU Central Library will remain open 24 hours from December 10 to December 24. High-speed Wi-Fi, group discussion rooms, and overnight coffee kiosks have been arranged.",
        "image": "https://images.unsplash.com/photo-1521587760476-6c12a4b04016?auto=format&fit=crop&w=1200&q=80",
        "category": "education",
        "isTrending": false,
        "isLocal": true,
        "likes": 129,
        "comments": [
            "Best decision by library management!"
        ],
        "uploadedDate": "2026-11-29",
        "uploadedTime": "10:15",
        "day": "Sunday",
        "status": "active"
    },
    {
        "id": 9,
        "type": "blog",
        "heading": "Cybersecurity Awareness Workshop Held in Collaboration with National CERT",
        "subHeading": "Students trained in ethical hacking, cloud defense, and zero-trust architecture",
        "description": "The Department of Cyber Security hosted a full-day hands-on workshop featuring industry red-team leads. Over 200 students participated in live vulnerability assessments and received participation certificates.",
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
        "heading": "Annual Blood Donation & Free Medical Camp Organized by AU Welfare Society",
        "subHeading": "Over 180 blood bags collected in partnership with Thalassemia Federation",
        "description": "Air University Students Welfare Society organized a mega blood donation drive and free eye/dental screening camp near the Central Cafeteria. Faculty members and students actively participated in the humanitarian cause.",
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
        "heading": "Career Fair 2026: 60+ Top Tech & Engineering Firms On Campus Next Week",
        "subHeading": "On-spot interviews for Software Engineers, Embedded Developers, and Management Trainees",
        "description": "The AU Placement Office has confirmed participation from 60+ leading organizations including Systems Limited, Nescom, Jazz, and Contour Software. Final-year students should bring multiple printed CVs and portfolio links.",
        "image": "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
        "category": "business",
        "isTrending": true,
        "isLocal": true,
        "likes": 152,
        "comments": [
            "CV review session kab hai?"
        ],
        "uploadedDate": "2026-11-26",
        "uploadedTime": "11:40",
        "day": "Thursday",
        "status": "active"
    },
    {
        "id": 12,
        "type": "news",
        "heading": "Spring 2027 Undergraduate Admissions Open Across All Campuses",
        "subHeading": "Apply online for BS Computer Science, AI, Cyber Security, Aerospace, and BBA",
        "description": "Air University has opened admissions for the Spring 2027 intake. Entry test schedules (AU-CBT) and merit calculation formulas are available on the official admissions portal.",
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
        "subHeading": "Hackathon is gonna happen....",
        "description": "hacakthon is gonna happen ",
        "image": "/images/1796708310209-363290031.png",
        "category": "events",
        "isTrending": true,
        "isLocal": true,
        "likes": 0,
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

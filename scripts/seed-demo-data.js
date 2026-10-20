import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../backend/src/config/db.js';
import { Admin } from '../backend/src/models/Admin.js';
import { Job } from '../backend/src/models/Job.js';
import { Application } from '../backend/src/models/Application.js';
import { RecruitmentNote } from '../backend/src/models/RecruitmentNote.js';

const seedData = async () => {
  try {
    console.log('\n======================================================');
    console.log('       CareerTrack Demo Data Seeder');
    console.log('======================================================\n');

    await connectDB();

    console.log('Cleaning existing collections...');
    await Promise.all([
      Admin.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      RecruitmentNote.deleteMany({}),
    ]);
    console.log('Collections cleared.');

    // 1. Create Default Administrator
    console.log('Seeding administrator account...');
    const admin = new Admin({
      name: 'Eleanor Vance (Head of Talent)',
      email: 'admin@careertrack.local',
      password: 'AdminSecurePassword123!',
      role: 'superadmin',
      isActive: true,
    });
    await admin.save();
    console.log('Admin account created: admin@careertrack.local / AdminSecurePassword123!');

    // 2. Create Jobs
    console.log('Seeding job postings...');
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + 30);

    const pastDate = new Date();
    pastDate.setDate(now.getDate() - 10);

    const jobs = await Job.create([
      {
        title: 'Senior Full Stack Engineer (MERN)',
        company: 'Veloce Labs',
        location: 'San Francisco, CA (Hybrid)',
        employmentType: 'Full-time',
        experienceLevel: 'Senior Level',
        salaryRange: {
          min: 145000,
          max: 180000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: [
          'Design and architect performant REST APIs using Node.js and Express.',
          'Build responsive, accessible user interfaces using modern React and TypeScript/Vite.',
          'Optimize MongoDB aggregation queries and enforce data validation schemas.',
          'Collaborate with product and UX design to deliver high-impact recruitment features.',
          'Mentor junior engineers and champion code review best practices.'
        ],
        qualifications: [
          '5+ years of full-stack web application development experience.',
          'Demonstrated expertise in JavaScript/TypeScript, React, Node.js, and MongoDB.',
          'Solid understanding of HTTP semantics, REST standards, and token authentication.',
          'Bachelor’s or Master’s degree in Computer Science, Software Engineering, or equivalent practical experience.'
        ],
        requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
        benefits: [
          'Comprehensive Health, Dental & Vision coverage',
          '401(k) matching up to 5%',
          'Flexible hybrid remote policy',
          '$2,500 annual professional development stipend',
          'Unlimited paid time off'
        ],
        applicationInstructions: 'Submit your application through the portal with a detailed summary of your previous production projects.',
        status: 'published',
        deadline: futureDate,
        postedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Frontend React Specialist',
        company: 'CraftUI Studios',
        location: 'New York, NY (Remote Permitted)',
        employmentType: 'Full-time',
        experienceLevel: 'Mid Level',
        salaryRange: {
          min: 110000,
          max: 140000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: [
          'Develop reusable React component libraries and design systems.',
          'Ensure cross-browser compatibility and accessible WCAG 2.1 AA standards.',
          'Collaborate with product designers to implement pixel-perfect user flows.',
          'Profile and improve frontend performance, reducing web vitals latency.'
        ],
        qualifications: [
          '3+ years building responsive SPAs with modern React.',
          'Proficiency with CSS3, utility-first CSS (Tailwind), and UI state management.',
          'Experience testing frontend components with Vitest or React Testing Library.'
        ],
        requiredSkills: ['React', 'Tailwind CSS', 'JavaScript', 'HTML5', 'CSS3', 'Vite'],
        benefits: [
          'Remote-first work culture',
          'Home office setup allowance',
          'Generous parental leave',
          'Annual team retreats'
        ],
        applicationInstructions: 'Include your portfolio or code examples showcasing clean component architecture.',
        status: 'published',
        deadline: futureDate,
        postedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Cloud Infrastructure & DevOps Engineer',
        company: 'ScaleGrid Systems',
        location: 'Austin, TX',
        employmentType: 'Contract',
        experienceLevel: 'Senior Level',
        salaryRange: {
          min: 130000,
          max: 165000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: [
          'Manage and maintain CI/CD deployment pipelines on GitHub Actions and Vercel.',
          'Implement automated database backups and zero-downtime MongoDB replica failovers.',
          'Monitor application telemetry, latency metrics, and API error rates.'
        ],
        qualifications: [
          '4+ years of DevOps or Cloud infrastructure engineering experience.',
          'Proficiency with Docker, Linux systems, and cloud platforms (AWS/GCP).',
          'Strong scripting skills in Bash or Node.js.'
        ],
        requiredSkills: ['Docker', 'AWS', 'CI/CD', 'GitHub Actions', 'MongoDB Atlas', 'Linux'],
        benefits: [
          'Flexible consulting hours',
          'High hourly/contract rate compensation',
          'Option for long-term contract extension'
        ],
        applicationInstructions: 'Please specify your availability and contract duration preference.',
        status: 'published',
        deadline: futureDate,
        postedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Junior Backend Developer',
        company: 'Apex Data Platforms',
        location: 'Remote',
        employmentType: 'Full-time',
        experienceLevel: 'Entry Level',
        salaryRange: {
          min: 75000,
          max: 95000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: [
          'Implement and document REST API endpoints under senior engineer guidance.',
          'Write automated unit and integration tests using Supertest and Vitest.',
          'Participate in daily standups and engineering design discussions.'
        ],
        qualifications: [
          'Strong foundational knowledge of JavaScript (ES6+), Node.js, and Express.',
          'Understanding of relational or document databases like MongoDB.',
          'Eagerness to learn production deployment workflows.'
        ],
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git'],
        benefits: [
          '1-on-1 Senior engineering mentorship',
          'Company-provided MacBook Pro',
          'Health and wellness stipend'
        ],
        applicationInstructions: 'Recent graduates and bootcamp alumni are encouraged to apply.',
        status: 'published',
        deadline: futureDate,
        postedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Staff Security & Compliance Specialist',
        company: 'TrustMatrix Cyber',
        location: 'Boston, MA (Hybrid)',
        employmentType: 'Full-time',
        experienceLevel: 'Lead / Executive',
        salaryRange: {
          min: 170000,
          max: 220000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: [
          'Perform security threat modeling across web applications and REST APIs.',
          'Audit token authentication, rate limiting, and input sanitization layers.',
          'Establish SOC2 compliance controls and incident response protocols.'
        ],
        qualifications: [
          '7+ years in application security and vulnerability management.',
          'Deep expertise in OWASP Top 10 vulnerabilities and modern mitigation strategies.'
        ],
        requiredSkills: ['Application Security', 'OWASP', 'Penetration Testing', 'Node.js', 'CORS & CSP'],
        benefits: ['Equity compensation package', 'Executive health plan'],
        applicationInstructions: 'Direct contact with VP of Engineering.',
        status: 'closed', // Manually closed job
        deadline: futureDate,
        postedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Product Marketing Coordinator (Internal Draft)',
        company: 'Veloce Labs',
        location: 'San Francisco, CA',
        employmentType: 'Part-time',
        experienceLevel: 'Entry Level',
        salaryRange: {
          min: 40000,
          max: 55000,
          currency: 'USD',
          isDisclosed: false,
        },
        responsibilities: ['Draft campaign copy for developer outreach.'],
        qualifications: ['Excellent written communication.'],
        requiredSkills: ['Copywriting', 'Social Media', 'Content Strategy'],
        benefits: [],
        applicationInstructions: '',
        status: 'draft', // Draft job - not visible to public
        deadline: null,
        postedAt: now,
      },
      {
        title: 'Legacy Systems Migration Analyst (Expired Opportunity)',
        company: 'Heritage Financial',
        location: 'Chicago, IL',
        employmentType: 'Contract',
        experienceLevel: 'Senior Level',
        salaryRange: {
          min: 120000,
          max: 150000,
          currency: 'USD',
          isDisclosed: true,
        },
        responsibilities: ['Review legacy COBOL/SQL queries.'],
        qualifications: ['10+ years legacy systems experience.'],
        requiredSkills: ['SQL', 'Data Migration'],
        benefits: [],
        applicationInstructions: '',
        status: 'published',
        deadline: pastDate, // Expired deadline - should not accept applications
        postedAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000),
      },
    ]);

    console.log(`Created ${jobs.length} job postings.`);

    // 3. Create Candidate Applications
    console.log('Seeding candidate applications across statuses...');
    const fullStackJob = jobs[0];
    const frontendJob = jobs[1];
    const backendJob = jobs[3];

    const applications = await Application.create([
      {
        jobId: fullStackJob._id,
        candidateName: 'Sophia Lin',
        candidateEmail: 'sophia.lin@example.org',
        candidatePhone: '+1 (415) 555-0192',
        educationalQualifications: 'B.S. in Computer Science, University of California, Berkeley (2020)',
        experience: '4 years of full-stack engineering at Fintech startup, focusing on React dashboards, microservices in Node.js, and high-volume MongoDB schemas.',
        technicalSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 'Tailwind CSS'],
        coverLetter: 'I have been following Veloce Labs for over two years. Having built several production-grade MERN stack applications with strict latency budgets, I am confident I can immediately deliver value to your engineering team.',
        status: 'Shortlisted',
        appliedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        jobId: fullStackJob._id,
        candidateName: 'Marcus Aurelius Vance',
        candidateEmail: 'marcus.vance@example.com',
        candidatePhone: '+1 (512) 555-8321',
        educationalQualifications: 'M.S. in Software Systems, Georgia Tech (2019)',
        experience: '6 years developing distributed web applications and high-availability REST APIs with Node.js and React.',
        technicalSkills: ['Node.js', 'Express', 'React', 'MongoDB', 'Docker', 'AWS'],
        coverLetter: 'I am excited by the engineering challenges at Veloce Labs. My background in full-stack architecture aligns directly with your mission to scale enterprise recruitment operations.',
        status: 'Interview Scheduled',
        appliedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        jobId: fullStackJob._id,
        candidateName: 'Amina Al-Mansoor',
        candidateEmail: 'amina.mansoor@example.net',
        candidatePhone: '+1 (206) 555-9482',
        educationalQualifications: 'B.Tech in Information Technology, NIT (2018)',
        experience: '5+ years leading full-stack squads, delivering cloud-native products with modern JavaScript and MongoDB Atlas.',
        technicalSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'GraphQL', 'Next.js'],
        coverLetter: 'My experience in building robust full-stack applications with high concurrency makes this role an ideal match for my technical skills.',
        status: 'Selected',
        appliedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        jobId: frontendJob._id,
        candidateName: 'David K. Peterson',
        candidateEmail: 'david.peterson@example.org',
        candidatePhone: '+1 (617) 555-2311',
        educationalQualifications: 'B.A. in Interactive Digital Media, Northeastern University (2021)',
        experience: '3 years specializing in component-driven UI architecture, Tailwind CSS design systems, and frontend accessibility.',
        technicalSkills: ['React', 'Tailwind CSS', 'Vite', 'HTML5/CSS3', 'JavaScript'],
        coverLetter: 'CraftUI Studios produces some of the cleanest visual experiences on the web. I would relish the opportunity to bring my component design skills to your client projects.',
        status: 'Under Review',
        appliedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        jobId: frontendJob._id,
        candidateName: 'Liam Chen',
        candidateEmail: 'liam.chen@example.com',
        candidatePhone: '+1 (312) 555-4490',
        educationalQualifications: 'Full Stack Web Development Certificate (2023)',
        experience: '1 year building personal React projects and open-source contributions.',
        technicalSkills: ['React', 'JavaScript', 'CSS3', 'Git'],
        coverLetter: 'I am an enthusiastic junior developer looking to learn from experienced engineers at CraftUI.',
        status: 'Submitted',
        appliedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000), // 12 hours ago
      },
      {
        jobId: backendJob._id,
        candidateName: 'Rachel Green',
        candidateEmail: 'rachel.green@example.co',
        candidatePhone: '+1 (212) 555-7834',
        educationalQualifications: 'B.S. in Computer Engineering, Columbia University (2023)',
        experience: 'Recent graduate with internships in REST API design and relational databases.',
        technicalSkills: ['Node.js', 'Express', 'MongoDB', 'Python'],
        coverLetter: 'I am applying for the Junior Backend position to apply my knowledge of Node.js and automated testing to real-world cloud problems.',
        status: 'Submitted',
        appliedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
      },
      {
        jobId: backendJob._id,
        candidateName: 'Carlos Ramirez',
        candidateEmail: 'carlos.ramirez@example.net',
        candidatePhone: '+1 (786) 555-9012',
        educationalQualifications: 'B.S. in Electrical Engineering (2017)',
        experience: '2 years general tech support, transitioning to software development.',
        technicalSkills: ['Basic JavaScript', 'HTML'],
        coverLetter: 'Looking for a starting opportunity in backend engineering.',
        status: 'Rejected',
        appliedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
    ]);

    console.log(`Created ${applications.length} candidate applications.`);

    // 4. Create Recruitment Notes
    console.log('Seeding internal recruitment notes...');
    await RecruitmentNote.create([
      {
        applicationId: applications[0]._id, // Sophia Lin
        adminId: admin._id,
        adminName: admin.name,
        content: 'Impressive code sample submitted on portfolio. Clean separation of concerns with React hooks and strong Mongoose query efficiency. Highly recommended for technical interview round.',
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        applicationId: applications[1]._id, // Marcus Aurelius Vance
        adminId: admin._id,
        adminName: admin.name,
        content: 'Completed technical screen on system architecture. Strong answers on MongoDB indexing and connection pooling in serverless environments. Onsite scheduled for Thursday.',
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        applicationId: applications[2]._id, // Amina Al-Mansoor
        adminId: admin._id,
        adminName: admin.name,
        content: 'Offer letter extended and accepted! Candidate demonstrated exceptional full-stack problem solving and team leadership during the final panel.',
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
    ]);

    console.log('Recruitment notes created.');
    console.log('\n======================================================');
    console.log('✅ DEMO DATA SEEDED SUCCESSFULLY!');
    console.log('======================================================');
    console.log('Admin Login:    admin@careertrack.local');
    console.log('Admin Password: AdminSecurePassword123!');
    console.log('Active Jobs:    4 published opportunities');
    console.log('Applications:   7 across all 6 guideline statuses');
    console.log('======================================================\n');
  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await disconnectDB();
    process.exit(0);
  }
};

seedData();

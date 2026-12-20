// Demo data for screenshots and testing.
//   npm run seed         -> creates the demo user and ~12 sample applications
//   npm run seed:clear   -> removes the demo user and their applications
// It only ever touches the demo account below. Your real data is never changed.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');
const Job = require('./models/Job');

const DEMO = { name: 'Demo User', email: 'demo@jobtrack.test', password: 'demo1234' };

// Dates are relative to today so the dashboard always looks current.
const startOfToday = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};
const DAY = 86400000;
const day = (offset) => new Date(startOfToday() + offset * DAY); // date only (UTC midnight)
const at = (offset, hour, minute = 0) => new Date(startOfToday() + offset * DAY + (hour * 60 + minute) * 60000);
const history = (...steps) => steps.map(([status, offset, hour = 11]) => ({ status, changedAt: at(offset, hour) }));

const jobs = [
  {
    companyName: 'Nimbus Labs', jobTitle: 'Java Backend Intern', location: 'Pune', jobType: 'Internship', workMode: 'Hybrid',
    salary: '20,000/month', status: 'Interview Scheduled', applicationDate: day(-12),
    interviewDate: at(2, 11), followUpDate: day(4), recruiterName: 'Riya Sharma', recruiterEmail: 'riya@nimbuslabs.example',
    companyWebsite: 'https://nimbuslabs.example', applicationUrl: 'https://nimbuslabs.example/careers/101',
    jobDescription: 'Build REST APIs with Spring Boot and MySQL.', notes: 'Prepare Spring Boot and SQL joins.',
    statusHistory: history(['Applied', -12, 0], ['Shortlisted', -7], ['Interview Scheduled', -3]),
  },
  {
    companyName: 'Orbit Systems', jobTitle: 'Software Developer Trainee', location: 'Bangalore', jobType: 'Full-time', workMode: 'On-site',
    salary: '4.5 LPA', status: 'Applied', applicationDate: day(-9), followUpDate: day(-2),
    recruiterName: 'Amit Verma', recruiterEmail: 'amit@orbitsystems.example', applicationUrl: 'https://orbitsystems.example/jobs/55',
    jobDescription: 'Full-stack development in a product team.', notes: 'Applied through the careers page. Follow up if no reply.',
    statusHistory: history(['Applied', -9, 0]),
  },
  {
    companyName: 'BlueFern Tech', jobTitle: 'MERN Stack Developer', location: 'Remote', jobType: 'Full-time', workMode: 'Remote',
    salary: '6 LPA', status: 'Shortlisted', applicationDate: day(-20), followUpDate: day(0),
    recruiterName: 'Neha Kulkarni', recruiterEmail: 'neha@bluefern.example',
    jobDescription: 'React, Node.js, MongoDB.', notes: 'HR call done. Waiting for the technical round date.',
    statusHistory: history(['Applied', -20, 0], ['Shortlisted', -10]),
  },
  {
    companyName: 'Quantum Cart', jobTitle: 'React Developer Intern', location: 'Hyderabad', jobType: 'Internship', workMode: 'Remote',
    salary: '15,000/month', status: 'Interview Scheduled', applicationDate: day(-26),
    interviewDate: at(5, 15, 30), followUpDate: day(6), recruiterName: 'Sanjay Rao',
    jobDescription: 'Build the storefront UI.', notes: 'Second round. Revise hooks and state management.',
    statusHistory: history(['Applied', -26, 0], ['Shortlisted', -19], ['Interview Scheduled', -8], ),
  },
  {
    companyName: 'Helio Finserv', jobTitle: 'Junior Java Developer', location: 'Pune', jobType: 'Full-time', workMode: 'On-site',
    salary: '5 LPA', status: 'Selected', applicationDate: day(-48),
    recruiterName: 'Pooja Desai', recruiterEmail: 'pooja@heliofinserv.example',
    jobDescription: 'Core banking modules in Java.', notes: 'Offer received. Joining date to be confirmed.',
    statusHistory: history(['Applied', -48, 0], ['Shortlisted', -40], ['Interview Scheduled', -30], ['Selected', -14]),
  },
  {
    companyName: 'Cobalt Analytics', jobTitle: 'Data Analyst Intern', location: 'Mumbai', jobType: 'Internship', workMode: 'Hybrid',
    salary: '12,000/month', status: 'Rejected', applicationDate: day(-35),
    jobDescription: 'Dashboards and reports.', notes: 'Rejected after the aptitude test. Practise more SQL.',
    statusHistory: history(['Applied', -35, 0], ['Shortlisted', -28], ['Rejected', -21]),
  },
  {
    companyName: 'Zenith Apps', jobTitle: 'Full Stack Intern', location: 'Pune', jobType: 'Internship', workMode: 'On-site',
    salary: '10,000/month', status: 'Applied', applicationDate: day(-4), followUpDate: day(3),
    applicationUrl: 'https://zenithapps.example/apply',
    jobDescription: 'Work on internal tools.', notes: 'Referred by a college senior.',
    statusHistory: history(['Applied', -4, 0]),
  },
  {
    companyName: 'Lumen Games', jobTitle: 'Backend Developer', location: 'Remote', jobType: 'Contract', workMode: 'Remote',
    salary: '40,000/month', status: 'Withdrawn', applicationDate: day(-64),
    jobDescription: 'Contract role on multiplayer services.', notes: 'Withdrew: the contract length was too short.',
    statusHistory: history(['Applied', -64, 0], ['Shortlisted', -55], ['Withdrawn', -50]),
  },
  {
    companyName: 'Stratus Cloud', jobTitle: 'Cloud Support Associate', location: 'Pune', jobType: 'Full-time', workMode: 'Hybrid',
    salary: '4 LPA', status: 'Shortlisted', applicationDate: day(-80), followUpDate: day(-5),
    recruiterName: 'Kunal Mehta', recruiterEmail: 'kunal@stratuscloud.example',
    jobDescription: 'AWS support and monitoring.', notes: 'Shortlisted after the AWS re/Start profile review. No date yet.',
    statusHistory: history(['Applied', -80, 0], ['Shortlisted', -60]),
  },
  {
    companyName: 'Pixel Forge', jobTitle: 'Frontend Developer', location: 'Bangalore', jobType: 'Full-time', workMode: 'Hybrid',
    salary: '7 LPA', status: 'Rejected', applicationDate: day(-100),
    jobDescription: 'React and design systems.', notes: 'Asked for 2 years of experience.',
    statusHistory: history(['Applied', -100, 0], ['Rejected', -90]),
  },
  {
    companyName: 'Vertex Soft', jobTitle: 'Spring Boot Developer', location: 'Pune', jobType: 'Full-time', workMode: 'On-site',
    salary: '5.5 LPA', status: 'Interview Scheduled', applicationDate: day(-125),
    interviewDate: at(1, 10), followUpDate: day(-1), recruiterName: 'Meera Joshi', recruiterEmail: 'meera@vertexsoft.example',
    jobDescription: 'Microservices with Spring Boot.', notes: 'Final HR round tomorrow. Carry documents.',
    statusHistory: history(['Applied', -125, 0], ['Shortlisted', -100], ['Interview Scheduled', -20]),
  },
  {
    companyName: 'Atlas Retail Tech', jobTitle: 'Software Engineer Intern', location: 'Chennai', jobType: 'Internship', workMode: 'Remote',
    salary: '18,000/month', status: 'Applied', applicationDate: day(-145),
    jobDescription: 'Internal inventory system.', notes: 'No response yet. Old application.',
    statusHistory: history(['Applied', -145, 0]),
  },
];

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing. Create backend/.env first (copy .env.example).');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to ${mongoose.connection.name}`);

  const existing = await User.findOne({ email: DEMO.email });
  if (existing) {
    const removed = await Job.deleteMany({ user: existing._id });
    await User.deleteOne({ _id: existing._id });
    console.log(`Removed the old demo user and ${removed.deletedCount} demo applications`);
  }

  if (process.argv.includes('--clear')) {
    console.log('Demo data cleared.');
    return;
  }

  const user = await User.create(DEMO);
  for (const job of jobs) {
    // Job.create runs validation and the save hook; the history above is kept as given.
    // eslint-disable-next-line no-await-in-loop
    await Job.create({ ...job, user: user._id });
  }

  console.log(`Created ${jobs.length} demo applications.\n`);
  console.log('Log in with:');
  console.log(`  Email:    ${DEMO.email}`);
  console.log(`  Password: ${DEMO.password}`);
};

run()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

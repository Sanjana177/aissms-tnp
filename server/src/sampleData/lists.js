// Everything here is invented: the people, the companies, the drives and the
// packages. Only the general pattern follows the college's published data:
// the size of each department, a middle package of about 4.5 to 5.5 LPA, and
// recruiters from IT, core engineering and business services.
import { DEPARTMENTS } from '../config/constants.js';

const [AIML, CHEM, CIVIL, COMP, ELEC, ENTC, VLSI, MECH, SANDWICH, ROBO] = DEPARTMENTS;
const SOFTWARE = [COMP, AIML];
const CIRCUIT = [ENTC, ELEC, VLSI];
const MACHINE = [MECH, SANDWICH, ROBO];

export const FIRST_NAMES = [
  'Aarav', 'Sneha', 'Rohan', 'Isha', 'Omkar', 'Tanvi', 'Aditya', 'Pooja', 'Siddharth', 'Neha', 'Kunal', 'Rutuja',
  'Yash', 'Shruti', 'Pranav', 'Vaishnavi', 'Atharva', 'Sakshi', 'Tejas', 'Gauri', 'Harshad', 'Mrunal', 'Akshay',
  'Ketaki', 'Nikhil', 'Samruddhi', 'Vedant', 'Aishwarya', 'Saurabh', 'Prachi', 'Imran', 'Ayesha', 'Joel', 'Riya',
];
export const LAST_NAMES = [
  'Kulkarni', 'Jadhav', 'Deshmukh', 'Patil', 'Shinde', 'Joshi', 'More', 'Gaikwad', 'Pawar', 'Bhosale', 'Chavan',
  'Kale', 'Salunkhe', 'Shaikh', 'Kamble', 'Thorat', 'Phadke', 'Wagh', 'Mane', 'Gokhale', 'Nikam', 'Sawant',
  'Dsouza', 'Agarwal', 'Rathod', 'Londhe', 'Bhagat',
];

// department, students in each batch, skills
export const DEPARTMENT_MIX = [
  [COMP, 8, ['Java', 'Python', 'React', 'Node.js', 'SQL', 'C++', 'AWS']],
  [MECH, 6, ['SolidWorks', 'AutoCAD', 'CATIA', 'ANSYS', 'GD&T', 'Excel']],
  [CIVIL, 6, ['STAAD.Pro', 'AutoCAD', 'Revit', 'Estimation', 'Surveying']],
  [ENTC, 5, ['Embedded C', 'MATLAB', 'IoT', 'Networking', 'Python']],
  [AIML, 5, ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Power BI']],
  [ELEC, 4, ['PLC', 'MATLAB', 'SCADA', 'Power Systems', 'AutoCAD']],
  [CHEM, 4, ['Aspen HYSYS', 'Process Safety', 'Excel', 'MATLAB']],
  [SANDWICH, 3, ['AutoCAD', 'Lean Manufacturing', 'CNC', 'SolidWorks']],
  [ROBO, 3, ['ROS', 'Python', 'PLC', 'Arduino', 'SolidWorks']],
  [VLSI, 2, ['Verilog', 'SystemVerilog', 'C', 'Python']],
];

// key: name, industry, location, description
export const COMPANIES = {
  sahyadri: ['Sahyadri Softworks', 'IT Services', 'Hinjawadi, Pune', 'Builds web and mobile products for banks and retailers.'],
  indrayani: ['Indrayani Infotech', 'IT Services', 'Magarpatta, Pune', 'Develops and supports business software for global clients.'],
  pavana: ['Pavana Cloudworks', 'Cloud Computing', 'Baner, Pune', 'Moves company systems to the cloud and keeps them running.'],
  deccan: ['Deccan Data Labs', 'Data and Analytics', 'Kharadi, Pune', 'Data engineering and machine learning for logistics firms.'],
  mula: ['Mula Motion Systems', 'Automotive', 'Chakan, Pune', 'Designs drivetrain parts and automated assembly lines.'],
  torna: ['Torna Auto Components', 'Automotive', 'Bhosari, Pune', 'Makes brake and suspension parts for vehicle makers.'],
  rajgad: ['Rajgad Robotics', 'Industrial Automation', 'Talawade, Pune', 'Builds robotic cells for welding, packing and inspection.'],
  konkan: ['Konkan Infra Projects', 'Construction', 'Navi Mumbai', 'Plans and builds bridges, roads and water supply works.'],
  krishna: ['Krishna Valley Constructions', 'Construction', 'Satara', 'Builds housing, schools and commercial complexes.'],
  koyna: ['Koyna Process Engineers', 'Chemicals and Process', 'Kurkumbh, Pune', 'Designs and runs treatment and process plants.'],
  bhima: ['Bhima Power Electronics', 'Electronics and Energy', 'Bhosari, Pune', 'Makes inverters, drives and industrial control panels.'],
  panshet: ['Panshet Semicon Design', 'Semiconductors', 'Baner, Pune', 'Designs and verifies chips for consumer devices.'],
  purandar: ['Purandar Telecom Networks', 'Telecom', 'Viman Nagar, Pune', 'Plans and maintains fibre and wireless networks.'],
  lohgad: ['Lohgad Business Advisors', 'Consulting', 'Shivajinagar, Pune', 'Advises firms on operations, finance and supply chains.'],
};

// batch: 0 = final year, -1 = last year's batch, 1 = next year's batch
// deadline: days from today. offers: how many students are selected
// stage "shortlist" = the drive is still open or in progress, with no results yet
export const DRIVES = [
  // Last year's batch: finished
  { company: 'indrayani', title: 'Graduate Software Trainee', lpa: 4.5, batch: -1, deadline: -430, cgpa: 6, backlogs: 0, departments: [...SOFTWARE, ...CIRCUIT, ...MACHINE], offers: 11 },
  { company: 'sahyadri', title: 'Associate Software Engineer', lpa: 7, batch: -1, deadline: -410, cgpa: 7, backlogs: 0, departments: [...SOFTWARE, ENTC], offers: 5 },
  { company: 'pavana', title: 'Cloud Support Engineer', lpa: 5.8, batch: -1, deadline: -402, cgpa: 6.5, backlogs: 0, departments: SOFTWARE, offers: 4 },
  { company: 'deccan', title: 'Data Engineer', lpa: 12.5, batch: -1, deadline: -395, cgpa: 8, backlogs: 0, departments: SOFTWARE, offers: 1 },
  { company: 'torna', title: 'Graduate Engineer Trainee', lpa: 4.2, batch: -1, deadline: -380, cgpa: 6, backlogs: 1, departments: [...MACHINE, ELEC], offers: 5 },
  { company: 'krishna', title: 'Site Engineer', lpa: 3.6, batch: -1, deadline: -360, cgpa: 6, backlogs: 1, departments: [CIVIL], offers: 4 },
  { company: 'koyna', title: 'Process Engineer', lpa: 5, batch: -1, deadline: -345, cgpa: 6.5, backlogs: 0, departments: [CHEM], offers: 2 },
  { company: 'bhima', title: 'Electrical Design Engineer', lpa: 4.8, batch: -1, deadline: -330, cgpa: 6.5, backlogs: 0, departments: [ELEC, ENTC], offers: 3 },
  { company: 'lohgad', title: 'Business Analyst', lpa: 5.5, batch: -1, deadline: -310, cgpa: 6.5, backlogs: 0, departments: DEPARTMENTS, offers: 3 },
  // Final-year batch: results out
  { company: 'indrayani', title: 'Graduate Software Trainee', lpa: 4.5, batch: 0, deadline: -75, cgpa: 6, backlogs: 0, departments: [...SOFTWARE, ...CIRCUIT, ...MACHINE], offers: 7 },
  { company: 'pavana', title: 'Cloud Support Engineer', lpa: 6, batch: 0, deadline: -58, cgpa: 6.5, backlogs: 0, departments: [...SOFTWARE, ENTC, ELEC], offers: 4 },
  { company: 'konkan', title: 'Site Engineer', lpa: 4.2, batch: 0, deadline: -44, cgpa: 6, backlogs: 1, departments: [CIVIL], offers: 3 },
  { company: 'torna', title: 'Graduate Engineer Trainee', lpa: 4.4, batch: 0, deadline: -36, cgpa: 6, backlogs: 1, departments: [...MACHINE, ELEC], offers: 4 },
  { company: 'koyna', title: 'Process Engineer', lpa: 5.2, batch: 0, deadline: -27, cgpa: 6.5, backlogs: 0, departments: [CHEM], offers: 1 },
  { company: 'deccan', title: 'Data Engineer', lpa: 14, batch: 0, deadline: -20, cgpa: 8, backlogs: 0, departments: SOFTWARE, offers: 1 },
  // Final-year batch: open now
  { company: 'mula', title: 'Graduate Engineer Trainee, Design', lpa: 5.5, batch: 0, deadline: 6, cgpa: 6.5, backlogs: 1, departments: [...MACHINE, ELEC], stage: 'shortlist' },
  { company: 'sahyadri', title: 'Associate Software Engineer', lpa: 7.5, batch: 0, deadline: 9, cgpa: 7, backlogs: 0, departments: [...SOFTWARE, ENTC], stage: 'applied' },
  { company: 'purandar', title: 'Network Engineer', lpa: 4.8, batch: 0, deadline: 13, cgpa: 6.5, backlogs: 0, departments: [ENTC, ELEC, COMP], stage: 'shortlist' },
  { company: 'panshet', title: 'Design Verification Engineer', lpa: 9, batch: 0, deadline: 18, cgpa: 7.5, backlogs: 0, departments: [ENTC, VLSI], stage: 'applied' },
  { company: 'rajgad', title: 'Robotics Intern', lpa: 4, batch: 1, deadline: 24, cgpa: 7, backlogs: 0, departments: [ROBO, MECH, AIML], stage: 'applied', jobType: 'Internship' },
];

// title, message, audience, days ago
export const ANNOUNCEMENTS = [
  ['Placement registrations are open', 'Final-year students can register on the portal now. Complete your academic details before you apply, because eligibility is checked against them.', 'everyone', 20],
  ['Aptitude training for third-year students', 'Company-specific aptitude practice starts next week. Attendance is taken at every session.', 'students', 12],
  ['Resume-building session this Saturday', 'Bring a printed draft of your resume to the seminar hall at 10 am.', 'students', 6],
  ['Mock interviews for shortlisted students', 'Shortlisted students can book a mock interview slot at the placement office.', 'students', 3],
  ['Rooms for this month\'s drives', 'Please confirm the seminar hall and interview rooms for the open drives by Friday.', 'tpo', 4],
  ['New drives announced', 'Five drives are open for applications. Check each deadline before you apply.', 'everyone', 1],
];

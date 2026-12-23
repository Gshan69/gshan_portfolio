export interface Project {
  title: string;
  category: 'Web' | 'AI / ML' | 'Cloud';
  subtitle: string;
  description: string;
  summary: string;
  stack: string[];
  art: string;
}
export const PROJECTS: Project[] = [
  {title:'Alderbrook',summary:'A web experience featured in my portfolio.',category:'Web',subtitle:'Website project',description:'A featured website project in my portfolio. The artwork shown here is a conceptual visual for the showcase.',stack:['Web development'],art:'alder'},
  {title:'AI-Driven Fraud & Anomaly Detection',summary:'Exploring unusual transaction patterns through machine learning.',category:'AI / ML',subtitle:'Machine learning · Transaction patterns',description:'Designed a machine learning approach to identify unusual transaction patterns and flag potentially fraudulent activity. Explored anomaly scoring and interpretable results to support further review.',stack:['Machine learning','Anomaly scoring','Data analysis'],art:'anomaly'},
  {title:'Handwritten Digit Recognition',summary:'A Java interface for recognizing handwritten digits.',category:'AI / ML',subtitle:'Computer vision · 95.6% accuracy',description:'Implemented Otsu’s method and a multilayer perceptron for handwritten digit recognition, achieving 95.6% accuracy. Built a Java J2SE graphical interface for visualization and interaction.',stack:['Java','Computer vision','Neural networks'],art:'digit'},
  {title:'Smart Campus Asset Recovery',summary:'A digital lost-and-found portal for university campuses.',category:'Web',subtitle:'Web application · Lost and found',description:'Developed a web-based university lost-and-found portal with item reporting, search, recovery tracking, administrator verification, and real-time notifications.',stack:['Web development','Application design'],art:'campus'},
  {title:'Context-Aware Cloud Load Balancing',summary:'A framework for distributing cloud workloads using live resource metrics.',category:'Cloud',subtitle:'Distributed systems · Resource allocation',description:'Designed a dynamic load-balancing framework using CPU usage, memory utilization, and network latency. Developed a weighted decision algorithm and simulated adaptive scaling to improve resource allocation.',stack:['Cloud computing','Distributed systems','Auto-scaling'],art:'cloud'}
];

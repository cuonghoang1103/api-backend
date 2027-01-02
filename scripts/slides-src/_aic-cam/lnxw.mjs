import { courseLesson } from './wfb.mjs';

const chapters = {17:'Appendix',20:'Windows command line'};

export function lesson(key,title,pages) {
  return courseLesson(key,title,pages,'Linux & Bash','linux-bash',chapters[key.split('-')[1]]);
}

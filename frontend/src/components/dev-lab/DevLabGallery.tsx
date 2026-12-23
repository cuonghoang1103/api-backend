'use client';
/** Trang /dev-lab — phòng lab lập trình: JavaScript, SQL, Docker… chung khung với /os-lab, /cpu-lab, /net-lab. */
import LabGallery from '../labs/LabGallery';

export default function DevLabGallery() {
  return (
    <LabGallery ns="dev-lab" copy={{
      eyebrowEn: 'Programming · Visual lab', eyebrowVi: 'Lập trình · Phòng lab trực quan',
      titleEn: 'Watch your code run', titleVi: 'Nhìn thấy mã của bạn chạy',
      leadEn: 'Step through JavaScript with its call stack and queues, pair up rows in a JOIN, count the pages an index saves, and drive a container through its whole life.',
      leadVi: 'Chạy JavaScript từng dòng cùng call stack và hai hàng đợi, ghép từng dòng của một phép JOIN, đếm số trang mà chỉ mục tiết kiệm được, và đưa một container đi trọn vòng đời.',
      links: [['Web Foundations', 'Web Foundations', '/courses/web-foundations'], ['PostgreSQL', 'PostgreSQL', '/courses/postgresql'], ['Docker', 'Docker', '/courses/docker']],
      first: 'js',
    }} />
  );
}

import { redirect } from 'next/navigation';

/** Danh sách nằm ngay ở /forum; đường này chỉ để ai cắt bớt địa chỉ vẫn tới đúng chỗ. */
export default function Page() { redirect('/forum'); }

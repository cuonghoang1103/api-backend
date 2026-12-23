/** Khoá React Query của Academy — tách khỏi hook để trang máy chủ nạp sẵn đúng khoá mà không kéo mã client. */
export const academyKeys = {
  all: ['academy'] as const,
  semesters: () => [...academyKeys.all, 'semesters'] as const,
  coursesBySemester: (semesterId: number) =>
    [...academyKeys.all, 'semester', semesterId, 'courses'] as const,
};

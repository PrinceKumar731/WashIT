export const mapLaundry = (l) => {
  if (!l) return null;
  return {
    _id: l.id,
    studentId: l.student_id,
    clothesDetails: l.clothes_details,
    count: l.count,
    status: l.status,
    submittedAt: l.submitted_at,
    deliveryDate: l.delivery_date,
    createdAt: l.created_at,
    updatedAt: l.updated_at,
  };
};

export const mapQuery = (q) => {
  if (!q) return null;
  return {
    _id: q.id,
    studentId: q.student_id,
    laundryId: q.laundry ? mapLaundry(q.laundry) : q.laundry_id,
    subject: q.subject,
    description: q.description,
    status: q.status,
    createdAt: q.created_at,
    updatedAt: q.updated_at,
  };
};

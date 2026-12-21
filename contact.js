const enquiryForm = document.querySelector('#enquiry-form');
if (enquiryForm) {
  enquiryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const status = document.querySelector('#form-status');
    const studentName = enquiryForm.elements.student_name.value.trim();
    const course = enquiryForm.elements.course.value.trim();
    const phone = enquiryForm.elements.phone.value.trim();
    const message = `Hi, I’d like to enquire about a free demo at Pranamya Tutorials.\n\nStudent’s name: ${studentName}\nInterested in: ${course}\nParent’s phone number: ${phone}`;
    status.textContent = 'Saving enquiry and opening WhatsApp. Please review the message there and tap Send to submit it.';
    try {
      const fd = new FormData();
      fd.append('student_name', studentName);
      fd.append('course', course);
      fd.append('phone', phone);
      fd.append('message', 'Free demo enquiry via Contact page');
      const params = new URLSearchParams(window.location.search);
      const utm = sessionStorage.getItem('pranamyaLeadSource') || params.get('utm_source') || '';
      fd.append('source', utm ? `Contact Page · ${utm}` : 'Contact Page');
      await Promise.race([
        fetch('process_enquiry.php', { method: 'POST', body: fd, keepalive: true }).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
    } catch (err) {
      // Never block WhatsApp redirect if backend logging fails.
    }
    window.location.href = `https://wa.me/${window.pranamyaWhatsapp || '919686575508'}?text=${encodeURIComponent(message)}`;
  });
}

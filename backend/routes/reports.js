const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const Form = require('../models/Form');
const { auth } = require('../middleware/auth');

const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');

// CSV export
router.get('/form/:formId/csv', auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const isCreator = form.createdBy?.toString() === req.user._id.toString();
    if (!isCreator && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const responses = await Response.find({ form: req.params.formId }).populate('submittedBy', 'name email');

    // convert each response to flat object
    const rows = responses.map(r => {
      const row = {
        responseId: r._id.toString(),
        submittedBy: r.submittedBy ? r.submittedBy.name : 'anonymous',
        submittedAt: r.submittedAt.toISOString(),
        sentimentLabel: r.sentiment?.label || 'neutral',
        sentimentScore: r.sentiment?.score || 0
      };
      (form.questions || []).forEach(q => {
        const ans = (r.answers || []).find(a => a.qid === q.qid);
        row[q.label] = ans ? (Array.isArray(ans.value) ? ans.value.join('|') : String(ans.value)) : '';
      });
      return row;
    });

    const fields = Object.keys(rows[0] || { responseId: 'responseId' });
    const parser = new Parser({ fields });
    const csv = parser.parse(rows);

    res.header('Content-Type', 'text/csv');
    res.attachment(`${form.title.replace(/\s+/g,'_')}_responses.csv`);
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating CSV' });
  }
});

// PDF export (simple listing)
router.get('/form/:formId/pdf', auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const isCreator = form.createdBy?.toString() === req.user._id.toString();
    if (!isCreator && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const responses = await Response.find({ form: req.params.formId }).populate('submittedBy', 'name email');

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${form.title.replace(/\s+/g,'_')}_responses.pdf"`);

    doc.pipe(res);

    doc.fontSize(20).text(`${form.title} - Responses`, { align: 'center' });
    doc.moveDown();

    responses.forEach((r, idx) => {
      doc.fontSize(12).text(`Response #${idx + 1}`, { underline: true });
      doc.text(`Submitted By: ${r.submittedBy ? r.submittedBy.name : 'anonymous'}`);
      doc.text(`Submitted At: ${r.submittedAt.toISOString()}`);
      doc.text(`Sentiment: ${r.sentiment?.label || 'neutral'} (score ${r.sentiment?.score || 0})`);
      doc.moveDown(0.2);

      (form.questions || []).forEach(q => {
        const ans = (r.answers || []).find(a => a.qid === q.qid);
        doc.font('Helvetica-Bold').text(q.label);
        doc.font('Helvetica').text(ans ? (Array.isArray(ans.value) ? ans.value.join(', ') : String(ans.value)) : '—');
        doc.moveDown(0.2);
      });

      doc.moveDown();
      if (idx < responses.length - 1) doc.addPage();
    });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating PDF' });
  }
});

module.exports = router;

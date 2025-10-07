// Application Data
const defaultStudents = [
    "Aarav Sharma", "Aditi Gupta", "Akash Patel", "Ananya Singh", "Arjun Reddy",
    "Divya Mehta", "Harsh Kumar", "Ishaan Joshi", "Kavya Nair", "Kiran Verma",
    "Manish Agarwal", "Neha Chauhan", "Nikhil Rao", "Pooja Sharma", "Priya Bansal",
    "Rahul Malhotra", "Riya Kapoor", "Rohan Trivedi", "Sakshi Jain", "Sanjay Mishra",
    "Shreya Pandey", "Siddharth Sinha", "Sneha Tiwari", "Tanvi Agrawal", "Tushar Bhatt",
    "Varun Saxena", "Vidya Pillai", "Vikash Dubey", "Yash Goyal", "Zara Khan"
];

const assessmentCriteria = [
    { name: "Understanding", marks: 10, description: "Problem understanding" },
    { name: "Planning", marks: 12, description: "Logic & planning" },
    { name: "Coding", marks: 15, description: "Code quality" },
    { name: "Results", marks: 8, description: "Working output" },
    { name: "Documentation", marks: 3, description: "Comments & docs" },
    { name: "Explanation", marks: 2, description: "Can explain work" }
];

// Application State
let currentStudents = [...defaultStudents];

// DOM Elements
let examDetailsForm, addStudentRowBtn, studentCountSpan, assessmentTableBody;
let generatePdfBtn, generateWordBtn, validateBtn, clearBtn;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeDOMElements();
    initializeApp();
    setupEventListeners();
});

function initializeDOMElements() {
    examDetailsForm = document.getElementById('examDetailsForm');
    addStudentRowBtn = document.getElementById('addStudentRowBtn');
    studentCountSpan = document.getElementById('studentCount');
    assessmentTableBody = document.getElementById('assessmentTableBody');
    generatePdfBtn = document.getElementById('generatePdfBtn');
    generateWordBtn = document.getElementById('generateWordBtn');
    validateBtn = document.getElementById('validateBtn');
    clearBtn = document.getElementById('clearBtn');
}

function initializeApp() {
    // Set default exam date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('examDate').value = today;
    
    // Generate initial assessment table
    generateAssessmentTable();
    updateStudentCount();
}

function setupEventListeners() {
    // Card toggle functionality
    document.querySelectorAll('.card-header').forEach(header => {
        if (header.onclick) return; // Skip if onclick already set
        const cardId = header.querySelector('.toggle-icon').id.replace('-icon', '');
        if (cardId !== 'undefined') {
            header.onclick = () => toggleCard(cardId);
        }
    });

    // Student management
    addStudentRowBtn.addEventListener('click', addStudentRow);

    // Action buttons
    generatePdfBtn.addEventListener('click', generatePdfDocument);
    generateWordBtn.addEventListener('click', generateWordDocument);
    validateBtn.addEventListener('click', validateForm);
    clearBtn.addEventListener('click', clearAllData);

    // Form validation
    const formInputs = examDetailsForm.querySelectorAll('input, textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });

    // Questions validation
    document.getElementById('question1').addEventListener('blur', validateField);
    document.getElementById('question2').addEventListener('blur', validateField);
}

// Card Toggle Functionality
function toggleCard(cardId) {
    const body = document.getElementById(cardId + '-body');
    const icon = document.getElementById(cardId + '-icon');
    
    if (body.classList.contains('collapsed')) {
        body.classList.remove('collapsed');
        icon.classList.remove('rotated');
        icon.textContent = '▼';
    } else {
        body.classList.add('collapsed');
        icon.classList.add('rotated');
        icon.textContent = '▲';
    }
}

// Student Management
function addStudentRow() {
    const newStudentName = `Student ${currentStudents.length + 1}`;
    currentStudents.push(newStudentName);
    generateAssessmentTable();
    updateStudentCount();
    showMessage(`New student added: ${newStudentName}`, 'success');
    
    // Scroll to the new row
    setTimeout(() => {
        const tableContainer = document.querySelector('.table-scroll');
        tableContainer.scrollTop = tableContainer.scrollHeight;
    }, 100);
}

function removeStudent(index) {
    if (currentStudents.length <= 1) {
        showMessage('Cannot remove the last student', 'error');
        return;
    }
    
    const removedName = currentStudents[index];
    currentStudents.splice(index, 1);
    generateAssessmentTable();
    updateStudentCount();
    showMessage(`Student removed: ${removedName}`, 'success');
}

function updateStudentCount() {
    studentCountSpan.textContent = currentStudents.length;
}

function generateAssessmentTable() {
    assessmentTableBody.innerHTML = '';
    
    currentStudents.forEach((studentName, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <input type="text" 
                       class="name-input" 
                       value="${studentName}"
                       onchange="updateStudentName(${index}, this.value)"
                       placeholder="Student name">
            </td>
            ${assessmentCriteria.map((criteria, criteriaIndex) => 
                `<td>
                    <input type="number" 
                           class="mark-input" 
                           id="mark_${index}_${criteriaIndex}"
                           min="0" 
                           max="${criteria.marks}" 
                           placeholder="0"
                           onchange="calculateTotal(${index})"
                           onblur="validateMark(this, ${criteria.marks})">
                </td>`
            ).join('')}
            <td>
                <span class="total-display" id="total_${index}">0</span>
            </td>
            <td>
                <button type="button" 
                        class="remove-btn" 
                        onclick="removeStudent(${index})"
                        title="Remove student">
                    ✕
                </button>
            </td>
        `;
        assessmentTableBody.appendChild(row);
    });
}

function updateStudentName(index, newName) {
    if (newName.trim()) {
        currentStudents[index] = newName.trim();
    } else {
        currentStudents[index] = `Student ${index + 1}`;
        document.querySelector(`input[onchange="updateStudentName(${index}, this.value)"]`).value = currentStudents[index];
    }
}

function calculateTotal(studentIndex) {
    let total = 0;
    assessmentCriteria.forEach((criteria, criteriaIndex) => {
        const markInput = document.getElementById(`mark_${studentIndex}_${criteriaIndex}`);
        const mark = parseInt(markInput.value) || 0;
        total += mark;
    });
    
    const totalElement = document.getElementById(`total_${studentIndex}`);
    totalElement.textContent = total;
    
    // Add visual feedback based on percentage
    const percentage = (total / 50) * 100;
    
    // Remove existing classes
    totalElement.classList.remove('total-excellent', 'total-good', 'total-needs-improvement');
    
    if (percentage >= 80) {
        totalElement.classList.add('total-excellent');
    } else if (percentage >= 60) {
        totalElement.classList.add('total-good');
    } else if (total > 0) {
        totalElement.classList.add('total-needs-improvement');
    }
}

function validateMark(input, maxMark) {
    const value = parseInt(input.value);
    
    if (isNaN(value) || value < 0) {
        input.value = '';
        showMessage('Mark cannot be negative', 'error');
    } else if (value > maxMark) {
        input.value = maxMark;
        showMessage(`Mark cannot exceed ${maxMark}`, 'error');
    }
    
    // Recalculate total for this student
    const studentIndex = input.id.split('_')[1];
    calculateTotal(parseInt(studentIndex));
}

// Form Validation
function validateField(event) {
    const field = event.target;
    clearFieldError(event);
    
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.id === 'duration') {
        const duration = parseInt(field.value);
        if (duration < 1 || duration > 6) {
            showFieldError(field, 'Duration must be between 1 and 6 hours');
            return false;
        }
    }
    
    field.classList.add('valid');
    return true;
}

function clearFieldError(event) {
    const field = event.target;
    field.classList.remove('invalid');
    const errorMsg = field.parentNode.querySelector('.error-text');
    if (errorMsg) {
        errorMsg.remove();
    }
}

function showFieldError(field, message) {
    field.classList.add('invalid');
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-text');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorMsg = document.createElement('div');
    errorMsg.className = 'error-text';
    errorMsg.textContent = message;
    field.parentNode.appendChild(errorMsg);
}

function validateForm() {
    let isValid = true;
    const requiredFields = [
        'subject', 'class', 'examDate', 'duration', 'teacherName', 'question1', 'question2'
    ];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Check if at least one student has marks
    let hasMarks = false;
    currentStudents.forEach((_, index) => {
        const totalElement = document.getElementById(`total_${index}`);
        if (totalElement) {
            const total = parseInt(totalElement.textContent);
            if (total > 0) {
                hasMarks = true;
            }
        }
    });
    
    if (!hasMarks) {
        showMessage('Please enter marks for at least one student', 'error');
        isValid = false;
    }
    
    if (isValid) {
        showMessage('Form validation successful!', 'success');
    } else {
        showMessage('Please fix the errors before generating documents', 'error');
    }
    
    return isValid;
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        // Clear form
        examDetailsForm.reset();
        document.getElementById('question1').value = '';
        document.getElementById('question2').value = '';
        
        // Reset students and table
        currentStudents = [...defaultStudents];
        generateAssessmentTable();
        updateStudentCount();
        
        // Set today's date
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('examDate').value = today;
        
        showMessage('All data cleared successfully', 'success');
    }
}

// Document Generation
function generatePdfDocument() {
    if (!validateForm()) {
        return;
    }
    
    showLoading();
    generatePdfBtn.disabled = true;
    generatePdfBtn.textContent = '📄 Generating PDF...';
    
    setTimeout(() => {
        try {
            const formData = getFormData();
            const studentData = getStudentData();
            
            if (studentData.length === 0) {
                showMessage('No student data to export. Please enter marks for at least one student.', 'error');
                return;
            }
            
            // Create PDF using HTML-to-PDF approach for better compatibility
            const pdfContent = createPdfHtmlContent(formData, studentData);
            downloadHtmlAsPdf(pdfContent, formData);
            
            showMessage('PDF document generated and downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error generating PDF:', error);
            showMessage('Error generating PDF. Please try again.', 'error');
        } finally {
            hideLoading();
            generatePdfBtn.disabled = false;
            generatePdfBtn.textContent = '📄 Generate PDF';
        }
    }, 1000);
}

function generateWordDocument() {
    if (!validateForm()) {
        return;
    }
    
    showLoading();
    generateWordBtn.disabled = true;
    generateWordBtn.textContent = '📝 Generating Word...';
    
    setTimeout(() => {
        try {
            const formData = getFormData();
            const studentData = getStudentData();
            
            if (studentData.length === 0) {
                showMessage('No student data to export. Please enter marks for at least one student.', 'error');
                return;
            }
            
            const wordContent = createWordContent(formData, studentData);
            downloadWordDocument(wordContent, formData);
            
            showMessage('Word document generated and downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error generating Word document:', error);
            showMessage('Error generating Word document. Please try again.', 'error');
        } finally {
            hideLoading();
            generateWordBtn.disabled = false;
            generateWordBtn.textContent = '📝 Generate Word';
        }
    }, 1000);
}

function getFormData() {
    return {
        subject: document.getElementById('subject').value,
        class: document.getElementById('class').value,
        examDate: document.getElementById('examDate').value,
        duration: document.getElementById('duration').value,
        teacherName: document.getElementById('teacherName').value,
        question1: document.getElementById('question1').value,
        question2: document.getElementById('question2').value
    };
}

function getStudentData() {
    return currentStudents.map((studentName, index) => {
        const marks = assessmentCriteria.map((_, criteriaIndex) => {
            const markInput = document.getElementById(`mark_${index}_${criteriaIndex}`);
            return parseInt(markInput.value) || 0;
        });
        const total = marks.reduce((sum, mark) => sum + mark, 0);
        
        return {
            name: studentName,
            marks: marks,
            total: total,
            percentage: Math.round((total / 50) * 100),
            grade: getGrade(Math.round((total / 50) * 100))
        };
    }).filter(student => student.total > 0);
}

function getGrade(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

// PDF Generation (HTML-based for better compatibility)
function createPdfHtmlContent(formData, studentData) {
    const formattedDate = new Date(formData.examDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const generatedDate = new Date().toLocaleDateString('en-IN');
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Computer Practical Exam Assessment - ${formData.subject} - ${formData.class}</title>
    <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: Arial, sans-serif; line-height: 1.4; color: #000; background: #fff; font-size: 12px; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 15px; }
        .header h1 { font-size: 18px; margin: 0 0 5px 0; }
        .header h2 { font-size: 16px; margin: 0; }
        .info-grid { display: table; width: 100%; margin-bottom: 20px; }
        .info-col { display: table-cell; width: 50%; padding: 10px; vertical-align: top; border: 1px solid #ccc; }
        .info-col h3 { margin: 0 0 10px 0; font-size: 14px; }
        .info-col p { margin: 5px 0; }
        .section { margin: 20px 0; }
        .section h3 { font-size: 14px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
        .question-box { border: 1px solid #ccc; padding: 10px; margin: 10px 0; background: #f9f9f9; }
        .question-box h4 { margin: 0 0 8px 0; font-size: 12px; }
        .criteria-list { font-size: 11px; }
        .criteria-list p { margin: 5px 0; }
        .assessment-table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 10px; }
        .assessment-table th, .assessment-table td { border: 1px solid #000; padding: 6px 4px; text-align: center; }
        .assessment-table th { background-color: #e0e0e0; font-weight: bold; }
        .assessment-table td:first-child { text-align: left; font-weight: bold; }
        .total-col { background-color: #f0f8ff !important; font-weight: bold; }
        .signature-section { margin-top: 40px; display: table; width: 100%; }
        .signature-col { display: table-cell; width: 50%; text-align: center; padding: 20px; }
        .signature-line { border-top: 1px solid #000; margin-top: 30px; padding-top: 5px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Computer Practical Exam Assessment</h1>
        <h2>${formData.subject} - ${formData.class}</h2>
    </div>
    
    <div class="info-grid">
        <div class="info-col">
            <h3>Exam Details</h3>
            <p><strong>Date:</strong> ${formattedDate}</p>
            <p><strong>Duration:</strong> ${formData.duration} hours</p>
            <p><strong>Total Marks:</strong> 50</p>
        </div>
        <div class="info-col">
            <h3>Teacher Information</h3>
            <p><strong>Teacher:</strong> ${formData.teacherName}</p>
            <p><strong>Students Assessed:</strong> ${studentData.length}</p>
            <p><strong>Generated:</strong> ${generatedDate}</p>
        </div>
    </div>
    
    <div class="section">
        <h3>Practical Questions</h3>
        <div class="question-box">
            <h4>Question 1:</h4>
            <p>${formData.question1.replace(/\n/g, '<br>')}</p>
        </div>
        <div class="question-box">
            <h4>Question 2:</h4>
            <p>${formData.question2.replace(/\n/g, '<br>')}</p>
        </div>
    </div>
    
    <div class="section">
        <h3>Assessment Criteria (Total: 50 Marks)</h3>
        <div class="criteria-list">
            ${assessmentCriteria.map((criteria, index) => `
                <p><strong>${index + 1}. ${criteria.name} (${criteria.marks} marks):</strong> ${criteria.description}</p>
            `).join('')}
        </div>
    </div>
    
    <div class="section">
        <h3>Student Assessment Results</h3>
        <table class="assessment-table">
            <thead>
                <tr>
                    <th>Student Name</th>
                    <th>Understanding<br>(10)</th>
                    <th>Planning<br>(12)</th>
                    <th>Coding<br>(15)</th>
                    <th>Results<br>(8)</th>
                    <th>Documentation<br>(3)</th>
                    <th>Explanation<br>(2)</th>
                    <th class="total-col">Total<br>(50)</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
                ${studentData.map(student => `
                    <tr>
                        <td>${student.name}</td>
                        ${student.marks.map(mark => `<td>${mark}</td>`).join('')}
                        <td class="total-col">${student.total}</td>
                        <td>${student.percentage}%</td>
                        <td>${student.grade}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="signature-section">
        <div class="signature-col">
            <div class="signature-line">
                <p>Teacher Signature</p>
                <p><strong>${formData.teacherName}</strong></p>
            </div>
        </div>
        <div class="signature-col">
            <div class="signature-line">
                <p>Head of Department</p>
                <p>Date: ___________</p>
            </div>
        </div>
    </div>
</body>
</html>`;
}

function downloadHtmlAsPdf(content, formData) {
    const filename = `Practical_Exam_Assessment_${formData.subject.replace(/\s+/g, '_')}_${formData.class.replace(/\s+/g, '_')}_${formData.examDate}.html`;
    
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 100);
}

// Word Document Generation
function createWordContent(formData, studentData) {
    const formattedDate = new Date(formData.examDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const generatedDate = new Date().toLocaleDateString('en-IN');
    
    return `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word" 
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>Computer Practical Exam Assessment</title>
    <!--[if gte mso 9]>
    <xml>
        <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>90</w:Zoom>
            <w:DoNotPromptForConvert/>
            <w:DoNotShowInsertionsAndDeletions/>
        </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.5; margin: 20px; color: #000; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 10px; }
        .header h2 { font-size: 18px; margin: 0; }
        .info-section { width: 100%; margin-bottom: 25px; }
        .info-row { display: table-row; }
        .info-col { display: table-cell; width: 50%; padding: 15px; vertical-align: top; border: 1px solid #ccc; }
        .info-col h3 { margin: 0 0 15px 0; font-size: 16px; color: #333; }
        .info-col p { margin: 8px 0; font-size: 14px; }
        .section { margin: 25px 0; }
        .section h3 { font-size: 16px; margin-bottom: 15px; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 8px; }
        .question-box { border: 1px solid #ccc; padding: 15px; margin: 15px 0; background-color: #f9f9f9; }
        .question-box h4 { margin: 0 0 10px 0; font-size: 14px; color: #333; }
        .question-box p { margin: 0; font-size: 14px; line-height: 1.6; }
        .criteria-section p { margin: 8px 0; font-size: 14px; }
        .assessment-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .assessment-table th, .assessment-table td { border: 1px solid #000; padding: 10px 8px; text-align: center; font-size: 12px; }
        .assessment-table th { background-color: #e0e0e0; font-weight: bold; }
        .assessment-table td:first-child { text-align: left; font-weight: bold; }
        .total-col { background-color: #f0f8ff !important; font-weight: bold; }
        .signature-section { margin-top: 50px; width: 100%; }
        .signature-row { display: table-row; }
        .signature-col { display: table-cell; width: 50%; text-align: center; padding: 30px 20px; }
        .signature-line { border-top: 1px solid #000; margin-top: 40px; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Computer Practical Exam Assessment</h1>
        <h2>${formData.subject} - ${formData.class}</h2>
    </div>
    
    <table class="info-section">
        <tr class="info-row">
            <td class="info-col">
                <h3>Exam Details</h3>
                <p><strong>Date:</strong> ${formattedDate}</p>
                <p><strong>Duration:</strong> ${formData.duration} hours</p>
                <p><strong>Total Marks:</strong> 50</p>
            </td>
            <td class="info-col">
                <h3>Teacher Information</h3>
                <p><strong>Teacher:</strong> ${formData.teacherName}</p>
                <p><strong>Students Assessed:</strong> ${studentData.length}</p>
                <p><strong>Generated:</strong> ${generatedDate}</p>
            </td>
        </tr>
    </table>
    
    <div class="section">
        <h3>Practical Questions</h3>
        <div class="question-box">
            <h4>Question 1:</h4>
            <p>${formData.question1.replace(/\n/g, '<br>')}</p>
        </div>
        <div class="question-box">
            <h4>Question 2:</h4>
            <p>${formData.question2.replace(/\n/g, '<br>')}</p>
        </div>
    </div>
    
    <div class="section criteria-section">
        <h3>Assessment Criteria (Total: 50 Marks)</h3>
        ${assessmentCriteria.map((criteria, index) => `
            <p><strong>${index + 1}. ${criteria.name} (${criteria.marks} marks):</strong> ${criteria.description}</p>
        `).join('')}
    </div>
    
    <div class="section">
        <h3>Student Assessment Results</h3>
        <table class="assessment-table">
            <thead>
                <tr>
                    <th>Student Name</th>
                    <th>Understanding<br/>(10)</th>
                    <th>Planning<br/>(12)</th>
                    <th>Coding<br/>(15)</th>
                    <th>Results<br/>(8)</th>
                    <th>Documentation<br/>(3)</th>
                    <th>Explanation<br/>(2)</th>
                    <th class="total-col">Total<br/>(50)</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
                ${studentData.map(student => `
                    <tr>
                        <td>${student.name}</td>
                        ${student.marks.map(mark => `<td>${mark}</td>`).join('')}
                        <td class="total-col">${student.total}</td>
                        <td>${student.percentage}%</td>
                        <td>${student.grade}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <table class="signature-section">
        <tr class="signature-row">
            <td class="signature-col">
                <div class="signature-line">
                    <p>Teacher Signature</p>
                    <p><strong>${formData.teacherName}</strong></p>
                </div>
            </td>
            <td class="signature-col">
                <div class="signature-line">
                    <p>Head of Department</p>
                    <p>Date: ___________</p>
                </div>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

function downloadWordDocument(content, formData) {
    const filename = `Practical_Exam_Assessment_${formData.subject.replace(/\s+/g, '_')}_${formData.class.replace(/\s+/g, '_')}_${formData.examDate}.doc`;
    
    const blob = new Blob([content], { 
        type: 'application/vnd.ms-word;charset=utf-8' 
    });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 100);
}

// Utility Functions
function showLoading() {
    document.getElementById('loadingOverlay').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.add('hidden');
}

function showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message-popup');
    existingMessages.forEach(msg => msg.remove());
    
    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `message-popup ${type}`;
    messageEl.textContent = message;
    document.body.appendChild(messageEl);
    
    // Show message
    setTimeout(() => {
        messageEl.classList.add('show');
    }, 100);
    
    // Remove message after 5 seconds
    setTimeout(() => {
        messageEl.classList.remove('show');
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 300);
    }, 5000);
}

// Initialize tooltips for touch devices
document.addEventListener('touchstart', function() {}, { passive: true });
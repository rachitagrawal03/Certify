// State
const AppState = {
    templateSrc: "",
    naturalWidth: 0,
    naturalHeight: 0,
    textConfig: {
        xPercent: 50,
        yPercent: 50,
        fontFamily: "'Playfair Display', serif",
        fontSize: 64,
        color: "#004B6B",
        fontWeight: "400",
        fontStyle: "italic"
    },
    students: [], // array of {id, name}
    customTexts: [], // array of {id, content, config, xPercent, yPercent}
    selectedId: 'main-text'
};

// DOM Handles
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');
const loading = document.getElementById('loading');

const templateImg = document.getElementById('template-img');
const canvasWrapper = document.getElementById('canvas-wrapper');
const draggableConcept = document.getElementById('draggable-text');
const hiddenRenderer = document.getElementById('hidden-renderer');

// --- Step 1: Upload Template Image ---
document.getElementById('template-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        AppState.templateSrc = event.target.result;
        templateImg.src = AppState.templateSrc;

        templateImg.onload = () => {
            AppState.naturalWidth = templateImg.naturalWidth;
            AppState.naturalHeight = templateImg.naturalHeight;

            step1.classList.remove('active');
            step2.classList.add('active');
            updateToolStyles();
        }
    };
    reader.readAsDataURL(file);
});


// --- Step 2: Editor Logic ---
const inputs = {
    fontFamily: document.getElementById('t-font-family'),
    fontSize: document.getElementById('t-font-size'),
    color: document.getElementById('t-color'),
    weight: document.getElementById('t-weight'),
    style: document.getElementById('t-style')
};

// Sync inputs to State and UI
function setActiveNode(id) {
    AppState.selectedId = id;

    document.querySelectorAll('.draggable').forEach(n => n.classList.remove('selected'));

    let conf = null;
    if (id === 'main-text') {
        draggableConcept.classList.add('selected');
        conf = AppState.textConfig;
    } else {
        const node = document.querySelector(`.custom-text-node[data-custom-id="${id}"]`);
        if (node) node.classList.add('selected');
        const customObj = AppState.customTexts.find(c => c.id === id);
        if (customObj) conf = customObj.config;
    }

    if (conf) {
        inputs.fontFamily.value = conf.fontFamily;
        inputs.fontSize.value = conf.fontSize;
        inputs.color.value = conf.color;
        inputs.weight.value = conf.fontWeight;
        inputs.style.value = conf.fontStyle;
    }
}

function updateToolStyles() {
    let conf = null;
    if (AppState.selectedId === 'main-text') {
        conf = AppState.textConfig;
    } else {
        const customObj = AppState.customTexts.find(c => c.id === AppState.selectedId);
        if (customObj) conf = customObj.config;
    }

    if (conf) {
        conf.fontFamily = inputs.fontFamily.value;
        conf.fontSize = parseInt(inputs.fontSize.value);
        conf.color = inputs.color.value;
        conf.fontWeight = inputs.weight.value;
        conf.fontStyle = inputs.style.value;
    }

    renderCanvasNodes();
}

function renderCanvasNodes() {
    const scaleRatio = canvasWrapper.offsetWidth / AppState.naturalWidth;
    if (!scaleRatio || isNaN(scaleRatio) || scaleRatio === Infinity) return;

    const mainDispSize = AppState.textConfig.fontSize * scaleRatio;
    draggableConcept.style.fontFamily = AppState.textConfig.fontFamily;
    draggableConcept.style.fontSize = `${mainDispSize}px`;
    draggableConcept.style.color = AppState.textConfig.color;
    draggableConcept.style.fontWeight = AppState.textConfig.fontWeight;
    draggableConcept.style.fontStyle = AppState.textConfig.fontStyle;

    const customNodes = canvasWrapper.querySelectorAll('.draggable.custom-text-node');
    customNodes.forEach(node => {
        const cId = node.dataset.customId;
        const co = AppState.customTexts.find(c => c.id === cId);
        if (co) {
            node.style.fontFamily = co.config.fontFamily;
            node.style.fontSize = `${co.config.fontSize * scaleRatio}px`;
            node.style.color = co.config.color;
            node.style.fontWeight = co.config.fontWeight;
            node.style.fontStyle = co.config.fontStyle;
        }
    });
}

Object.values(inputs).forEach(input => {
    input.addEventListener('input', updateToolStyles);
});

// Ensure text scales correctly when window is resized
new ResizeObserver(() => {
    if (AppState.naturalWidth) renderCanvasNodes();
}).observe(canvasWrapper);

// Dragging feature
let isDragging = false;
let currentDragElement = null;
let diffX = 0, diffY = 0;

function attachDragEvents(element, elementId, onPositionUpdate) {
    element.addEventListener('mousedown', (e) => {
        setActiveNode(elementId);
        isDragging = true;
        currentDragElement = element;
        element.classList.add('dragging');
        const rect = element.getBoundingClientRect();
        diffX = e.clientX - rect.left;
        diffY = e.clientY - rect.top;
        currentDragElement.onPositionUpdate = onPositionUpdate;
    });
}

attachDragEvents(draggableConcept, 'main-text', (xPct, yPct) => {
    AppState.textConfig.xPercent = xPct;
    AppState.textConfig.yPercent = yPct;
});

setActiveNode('main-text');

document.addEventListener('mousemove', (e) => {
    if (!isDragging || !currentDragElement) return;
    const containerRect = canvasWrapper.getBoundingClientRect();

    let x = e.clientX - containerRect.left - diffX + (currentDragElement.offsetWidth / 2);
    let y = e.clientY - containerRect.top - diffY + (currentDragElement.offsetHeight / 2);

    x = Math.max(0, Math.min(x, containerRect.width));
    y = Math.max(0, Math.min(y, containerRect.height));

    let xPercent = (x / containerRect.width) * 100;
    let yPercent = (y / containerRect.height) * 100;

    currentDragElement.style.left = `${xPercent}%`;
    currentDragElement.style.top = `${yPercent}%`;

    if (currentDragElement.onPositionUpdate) {
        currentDragElement.onPositionUpdate(xPercent, yPercent);
    }
});

document.addEventListener('mouseup', () => {
    if (isDragging && currentDragElement) {
        isDragging = false;
        currentDragElement.classList.remove('dragging');
        currentDragElement = null;
    }
});

// Add Custom Text UI Hook
document.getElementById('btn-add-custom-text').addEventListener('click', () => {
    const inputEl = document.getElementById('custom-text-input');
    const val = inputEl.value.trim();
    if (!val) return;

    const customObj = {
        id: Date.now().toString(),
        content: val,
        xPercent: 50,
        yPercent: 75, // spawn a bit lower than main name
        config: {
            fontFamily: AppState.textConfig.fontFamily,
            fontSize: Math.floor(AppState.textConfig.fontSize * 0.7),
            color: AppState.textConfig.color,
            fontWeight: AppState.textConfig.fontWeight,
            fontStyle: AppState.textConfig.fontStyle
        }
    };
    AppState.customTexts.push(customObj);

    const newEl = document.createElement('div');
    newEl.className = 'draggable custom-text-node';
    newEl.dataset.customId = customObj.id;
    newEl.textContent = val;
    newEl.title = "Double-click to remove";

    newEl.style.left = `${customObj.xPercent}%`;
    newEl.style.top = `${customObj.yPercent}%`;

    // Remove on double click
    newEl.addEventListener('dblclick', () => {
        if (confirm(`Remove "${val}" from certificate?`)) {
            newEl.remove();
            AppState.customTexts = AppState.customTexts.filter(c => c.id !== customObj.id);
            if (AppState.selectedId === customObj.id) {
                setActiveNode('main-text');
            }
        }
    });

    attachDragEvents(newEl, customObj.id, (xPct, yPct) => {
        customObj.xPercent = xPct;
        customObj.yPercent = yPct;
    });

    canvasWrapper.appendChild(newEl);
    setActiveNode(customObj.id);
    renderCanvasNodes();
    inputEl.value = '';
});


// --- Step 3: Excel Parse ---
document.getElementById('excel-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    showLoad("Reading Excel...", "Extracting students...");

    const reader = new FileReader();
    reader.onload = (event) => {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        AppState.students = [];
        // Assuming row 0 is header. Loop from 1.
        for (let i = 1; i < json.length; i++) {
            const row = json[i];
            if (!row || row.length === 0) continue;

            let id = "", name = "", email = "";
            if (row.length >= 2) {
                id = String(row[0]).trim();
                name = String(row[1]).trim();
                if (row.length >= 3) {
                    email = String(row[2]).trim();
                }
            } else if (row.length === 1) {
                id = `S-${i}`; // fallback
                name = String(row[0]).trim();
            }
            if (name) AppState.students.push({ id, name, email });
        }

        document.getElementById('records-count').textContent = `Loaded ${AppState.students.length} students ready for generation.`;
        buildTable();

        step2.classList.remove('active');
        step3.classList.add('active');
        hideLoad();
    };
    reader.readAsArrayBuffer(file);
});

function buildTable() {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    AppState.students.forEach((student, index) => {
        const tr = document.createElement('tr');
        const emailDisplay = student.email ? `<a href="mailto:${student.email}" style="color: var(--primary); text-decoration: none;">${student.email}</a>` : `<span style="color: var(--text-muted); font-style: italic;">No email</span>`;
        tr.innerHTML = `
            <td style="color: var(--text-muted); font-weight: 500;">${student.id}</td>
            <td style="font-weight: 600;">${student.name}</td>
            <td style="font-size: 0.9rem;">${emailDisplay}</td>
            <td style="text-align: right;">
                <button class="btn btn-outline btn-sm" onclick="downloadIndividual(${index}, 'png')">PNG</button>
                <button class="btn btn-primary btn-sm" onclick="downloadIndividual(${index}, 'pdf')">PDF</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}


// --- Generation Engine ---

function setupRendererNode(studentName) {
    hiddenRenderer.innerHTML = '';

    // Build the exact 1:1 scale div
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.width = `${AppState.naturalWidth}px`;
    wrapper.style.height = `${AppState.naturalHeight}px`;
    wrapper.style.background = '#fff';

    const bg = document.createElement('img');
    bg.src = AppState.templateSrc;
    bg.style.width = '100%';
    bg.style.height = '100%';

    const txt = document.createElement('div');
    txt.textContent = studentName;
    txt.style.position = 'absolute';
    txt.style.left = `${AppState.textConfig.xPercent}%`;
    txt.style.top = `${AppState.textConfig.yPercent}%`;
    txt.style.transform = 'translate(-50%, -50%)';
    txt.style.whiteSpace = 'nowrap';
    txt.style.fontFamily = AppState.textConfig.fontFamily;
    txt.style.fontSize = `${AppState.textConfig.fontSize}px`;
    txt.style.color = AppState.textConfig.color;
    txt.style.fontWeight = AppState.textConfig.fontWeight;
    txt.style.fontStyle = AppState.textConfig.fontStyle;

    wrapper.appendChild(bg);
    wrapper.appendChild(txt);

    // Render custom texts
    if (AppState.customTexts) {
        AppState.customTexts.forEach(c => {
            const cTxt = document.createElement('div');
            cTxt.textContent = c.content;
            cTxt.style.position = 'absolute';
            cTxt.style.left = `${c.xPercent}%`;
            cTxt.style.top = `${c.yPercent}%`;
            cTxt.style.transform = 'translate(-50%, -50%)';
            cTxt.style.whiteSpace = 'nowrap';
            if (c.config) {
                cTxt.style.fontFamily = c.config.fontFamily;
                cTxt.style.fontSize = `${c.config.fontSize}px`;
                cTxt.style.color = c.config.color;
                cTxt.style.fontWeight = c.config.fontWeight;
                cTxt.style.fontStyle = c.config.fontStyle;
            }
            wrapper.appendChild(cTxt);
        });
    }

    hiddenRenderer.appendChild(wrapper);

    return wrapper;
}

async function createSnap(studentName) {
    const node = setupRendererNode(studentName);
    // wait a few ms to ensure font applies
    await new Promise(r => setTimeout(r, 60));

    return await html2canvas(node, {
        scale: 1, // keeping 1:1 with natural resolution
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
    });
}

async function createPDF(canvas) {
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const isLandscape = canvas.width > canvas.height;
    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: isLandscape ? 'l' : 'p',
        unit: 'px',
        format: [canvas.width, canvas.height]
    });
    pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
    return pdf;
}


// --- Export Functions ---

window.downloadIndividual = async (index, type) => {
    const std = AppState.students[index];
    showLoad("Generating...", `Processing certificate for ${std.name}`);

    try {
        const canvas = await createSnap(std.name);

        if (type === 'png') {
            canvas.toBlob((blob) => {
                saveAs(blob, `Certificate_${std.id}_${std.name}.png`);
                hideLoad();
            });
        } else {
            const pdf = await createPDF(canvas);
            pdf.save(`Certificate_${std.id}_${std.name}.pdf`);
            hideLoad();
        }
    } catch (e) {
        console.error(e);
        alert("Error generating file.");
        hideLoad();
    }
};

// Batch PNG
document.getElementById('btn-zip-png').addEventListener('click', async () => {
    const zip = new JSZip();
    const total = AppState.students.length;

    for (let i = 0; i < total; i++) {
        const std = AppState.students[i];
        showLoad("Zipping PNGs...", `Generating ${i + 1} of ${total} : ${std.name}`);

        const canvas = await createSnap(std.name);
        const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
        zip.file(`Certificate_${std.id}_${std.name}.png`, blob);
    }

    showLoad("Packaging ZIP...", "Almost done...");
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "Certificates_Batch_PNG.zip");
    hideLoad();
});

// Batch PDF
document.getElementById('btn-zip-pdf').addEventListener('click', async () => {
    const zip = new JSZip();
    const total = AppState.students.length;

    for (let i = 0; i < total; i++) {
        const std = AppState.students[i];
        showLoad("Zipping PDFs...", `Generating ${i + 1} of ${total} : ${std.name}`);

        const canvas = await createSnap(std.name);
        const pdf = await createPDF(canvas);
        zip.file(`Certificate_${std.id}_${std.name}.pdf`, pdf.output('arraybuffer'));
    }

    showLoad("Packaging ZIP...", "Almost done...");
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "Certificates_Batch_PDF.zip");
    hideLoad();
});

// --- Step 4: Email Logic ---
let quill;
document.getElementById('btn-draft-email').addEventListener('click', () => {
    step3.classList.remove('active');
    document.getElementById('step4').classList.add('active');

    // Initialize Editor if not already
    if (!quill) {
        quill = new Quill('#editor-container', {
            theme: 'snow',
            modules: {
                toolbar: [
                    [{ 'font': [] }, { 'size': [] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'color': [] }, { 'background': [] }],
                    [{ 'script': 'sub' }, { 'script': 'super' }],
                    [{ 'header': 1 }, { 'header': 2 }, 'blockquote'],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    [{ 'align': [] }],
                    ['link', 'image'],
                    ['clean']
                ]
            },
            placeholder: 'Select a draft template from above or start typing here...'
        });

        // Template Logic
        const emailTemplates = {
            course: '<p>Dear {FirstName},</p><p><br></p><p>Congratulations on successfully completing the <strong>[Course Name]</strong>! We are thrilled to celebrate this milestone with you.</p><p><br></p><p>Please find attached your official course completion certificate in both PDF and PNG formats. Feel free to share your achievement on your professional networks!</p><p><br></p><p>Best Regards,</p><p><strong>[Your Name/Title]</strong></p><p>[Your Organization]</p>',
            webinar: '<p>Hello {FirstName},</p><p><br></p><p>Thank you for attending our recent webinar on <strong>[Course Name]</strong>. We hope you found the session informative and engaging.</p><p><br></p><p>As a token of our appreciation, please find your certificate of attendance attached below.</p><p><br></p><p>Warm Regards,</p><p><strong>Webinar Organizing Committee</strong></p><p>[Your Organization]</p>',
            award: '<p>Dear {FirstName},</p><p><br></p><p>It is with great pleasure that we present you with this Certificate of Excellence for <strong>[Course Name]</strong>.</p><p><br></p><p>Your hard work and dedication have truly set you apart, and we are proud to acknowledge your outstanding performance. Your official certificate is attached.</p><p><br></p><p>Sincerely,</p><p><strong>[Your Name]</strong></p><p>[Your Title], [Your Organization]</p>'
        };

        document.getElementById('email-templates').addEventListener('change', (e) => {
            const tempKey = e.target.value;
            if (tempKey && emailTemplates[tempKey]) {
                quill.root.innerHTML = emailTemplates[tempKey].trim();
                // Optionally update subject line contextually
                const pSub = document.getElementById('email-subject');
                if (tempKey === 'course') pSub.value = 'Congratulations! Your Course Completion Certificate';
                if (tempKey === 'webinar') pSub.value = 'Your Webinar Attendance Certificate';
                if (tempKey === 'award') pSub.value = 'Your Certificate of Excellence';
            }
        });
    }
});

document.getElementById('btn-send-emails').addEventListener('click', async () => {
    const url = document.getElementById('gas-url').value.trim();
    if (!url) {
        alert("Please enter your Google Apps Script Web App URL first.");
        return;
    }

    const subject = document.getElementById('email-subject').value.trim();
    const rawBody = quill.root.innerHTML; // Get HTML from editor
    const total = AppState.students.length;

    if (total === 0) return alert("No students loaded.");

    let sentCount = 0;

    if (!confirm(`Are you sure you want to send ${total} emails individually? Make sure your Excel column C contains the actual Email Addresses.`)) return;

    for (let i = 0; i < total; i++) {
        const std = AppState.students[i];
        if (!std.email || !std.email.includes("@")) {
            console.warn(`Skipping ${std.name} due to missing/invalid email: ${std.email}`);
            continue;
        }

        showLoad("Sending Emails...", `Processing ${i + 1} of ${total} : ${std.name}`);

        // 1. Personalize Template
        const firstName = std.name.split(' ')[0];
        const personalizedBody = rawBody
            .replace(/\{FirstName\}/g, firstName)
            .replace(/\{FullName\}/g, std.name);

        // 2. Generate PDF and PNG in Base64
        const canvas = await createSnap(std.name);
        const pngData = canvas.toDataURL('image/png').split(',')[1];

        const pdf = await createPDF(canvas);
        const pdfDataUri = pdf.output('datauristring');
        const pdfData = pdfDataUri.split(',')[1];

        // 3. Send Payload to GAS
        const payload = {
            recipient: std.email,
            subject: subject,
            bodyHtml: personalizedBody,
            attachments: [
                { name: `Certificate_${std.name.replace(/\s+/g, '_')}.png`, mimeType: 'image/png', base64: pngData },
                { name: `Certificate_${std.name.replace(/\s+/g, '_')}.pdf`, mimeType: 'application/pdf', base64: pdfData }
            ]
        };

        try {
            await fetch(url, {
                method: 'POST',
                mode: 'no-cors',
                body: JSON.stringify(payload),
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8',
                }
            });
            sentCount++;
        } catch (err) {
            console.error("Failed to send to: ", std.email, err);
        }
    }

    hideLoad();
    if (sentCount === 0) {
        alert("No emails sent. Make sure column C in your Excel file contains valid email addresses.");
    } else {
        alert(`✅ Successfully sent individual emails to ${sentCount} students!`);
    }
});

// Helpers
function showLoad(title, sub) {
    document.getElementById('load-title').innerText = title;
    document.getElementById('load-sub').innerText = sub;
    loading.classList.add('active');
}
function hideLoad() {
    loading.classList.remove('active');
}

// --- Help Modal Logic ---
const gasCode = `// Function automatically triggered by our Javascript fetch() POST request
function doPost(e) {
  try {
    // 1. Parse the Incoming JSON Data from our Web App
    const data = JSON.parse(e.postData.contents);
    
    // 2. Decode the Base64 Strings into actual PDF and PNG files
    let attachments = data.attachments.map(att => {
      let decoded = Utilities.base64Decode(att.base64);
      return Utilities.newBlob(decoded, att.mimeType, att.name);
    });

    // 3. Send the Email using the user's Gmail!
    MailApp.sendEmail({
      to: data.recipient,
      subject: data.subject,
      htmlBody: data.bodyHtml, // Uses the rich HTML styles composed in Quill.js
      attachments: attachments
    });

    // 4. Return Success Code back to Web App
    return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
    
  } catch (err) {
    return ContentService.createTextOutput("Error: " + err.toString()).setMimeType(ContentService.MimeType.TEXT);
  }
}

// Security Requirement: Google Apps Script needs a GET fallback
function doGet() {
  return ContentService.createTextOutput("Certificate Sender is Active.");
}`;

document.getElementById('btn-copy-script').addEventListener('click', () => {
    navigator.clipboard.writeText(gasCode).then(() => {
        const btn = document.getElementById('btn-copy-script');
        const orig = btn.innerText;
        btn.innerText = "✅ Copied!";
        btn.style.borderColor = "green";
        btn.style.color = "green";
        setTimeout(() => {
            btn.innerText = orig;
            btn.style.borderColor = "var(--border)";
            btn.style.color = "var(--text-main)";
        }, 2000);
    });
});

document.getElementById('btn-how-deploy').addEventListener('click', () => {
    document.getElementById('deploy-modal').classList.add('active');
});

document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('deploy-modal').classList.remove('active');
});

document.getElementById('deploy-modal').addEventListener('click', (e) => {
    if (e.target.id === 'deploy-modal') {
        document.getElementById('deploy-modal').classList.remove('active');
    }
});

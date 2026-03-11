# 🎓 Advanced Certificate Generator & Bulk Emailer

A 100% client-side web application for automatically generating personalized certificates from Excel data and dispatching them securely via Gmail. Say goodbye to expensive SaaS tools and clunky Mail-Merge setups!

![Home Screen](images/HomeScreen.png)

## ✨ Features

- **Visual Drag-and-Drop Editor**: Upload your blank certificate template, drag the dynamic Student Name precisely where it belongs, and customize the typography using beautiful Google Fonts.
- **Independent Typography Controls**: Every piece of text (names, dates, course titles) can have its own completely independent font, color, size, and styling.
- **Instant Excel Integration**: Simply drop an `.xlsx` file containing names and emails. The app instantly maps your data and previews exactly who will receive exactly what without ever touching a backend server.
- **Lightning Fast Bulk Actions**: Export 100+ perfect, high-resolution PNGs or standard PDFs for an entire cohort in seconds. The app smartly compresses them all into a ready-to-download `.zip` file.
- **Automated Dispatch Engine**: Forget manual attachments. Draft a personalized email using the rich-text editor, and the app will generate, attach, and dynamically send the individual certificates straight from your connected Gmail via Google Apps Script.
- **100% Privacy Compliant**: Works entirely within your browser for ultimate privacy and speed!

---

## 📸 Screenshots

### 1. Visual Canvas Layout & Typography

![Layout & Typography](images/Layout%20&%20Typography.png)

### 2. Processing Dashboard

![Processing Dashboard](images/Processing%20Dashboard.png)

### 3. Deploying the Secure Email Server

![Deploy Email Server](images/Deploy%20Email%20Server.png)

### 4. Compose & Send Emails

![Compose & Send](images/Compose%20&%20Send.png)

### 5. Automated Direct Dispatch

![Sending Mails](images/Sending%20Mails.png)

### 6. Example Received Certificate

![Received Mail](images/Received%20Mail.png)

---

## 🚀 How to Use It

1. **Upload Template**: Drag & drop your blank certificate design (in PNG or JPG format).
2. **Design & Data**: Drag the dynamic fields to your desired coordinates and style the typography. Click "➕ Add" if you want to include extra text like Course Titles or passing dates. Then, upload your Excel file containing rows of student names and emails.
3. **Preview & Export**: Instantly preview all records. With one click, generate a ZIP file containing perfectly rendered PDFs or PNGs for the entire cohort.
4. **Deploy Secure Script**: Copy the 5-line script provided by the app, paste it into a Google Apps Script document on your Google account, and deploy it as a Web App to securely link the generator to your own Gmail.
5. **Automated Dispatch**: Draft a custom email message using the smart tags, and the app will do the rest—packaging and delivering each student's certificate attached via your linked Gmail!

---

## 🛠️ Built With

This application was carefully engineered relying only on powerful client-side libraries without needing a traditional backend database.

- **[SheetJS (xlsx)](https://sheetjs.com/)** - For instant, client-side spreadsheet parsing.
- **[html2canvas](https://html2canvas.hertzen.com/)** - To execute pixel-perfect "digital screenshots" of the HTML DOM layout straight to PNGs.
- **[jsPDF](https://parall.ax/products/jspdf)** - To convert the generated canvas elements securely into standard `.pdf` document files.
- **[JSZip](https://stuk.github.io/jszip/)** - Used to cleverly intercept, package, and compress bulk files into a single batch download.
- **[Quill.js](https://quilljs.com/)** - Provides the beautiful Word-style rich text email draft editor for the Gmail mail merge.
- **[Google Apps Script](https://developers.google.com/apps-script)** - Securely handles dispatching the emails via the Google Web App environment.

## 🔒 Security & Privacy

Since this app executes **100% Client-Side**, your users' data (Emails, Names, IDs) never touches an external server. It sits securely strictly in local browser memory. This guarantees total compliance with GDPR and strict internal corporate data privacy rules!

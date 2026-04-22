const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

app.use(express.json());
app.use(express.static(__dirname));

// Data parhne ka function
function getFileData(file) {
    if (!fs.existsSync(file)) {
        fs.writeFileSync(file, JSON.stringify({ contacts: [] }, null, 2));
    }
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

// Login API
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!fs.existsSync(USERS_FILE)) {
        return res.status(500).json({ success: false, message: "Users file missing!" });
    }
    const usersData = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    const user = usersData.users.find(u => u.username === username && u.password === password);
    
    if (user) {
        res.json({ success: true, username: user.username });
    } else {
        res.status(401).json({ success: false, message: "Ghalat Username ya Password!" });
    }
});

// Contacts Get API (Har user ki apni file se)
app.get('/api/contacts/:username', (req, res) => {
    const userFile = path.join(__dirname, `contacts_${req.params.username}.json`);
    res.json(getFileData(userFile));
});

// Contact Save API
app.post('/api/contacts/:username', (req, res) => {
    const userFile = path.join(__dirname, `contacts_${req.params.username}.json`);
    const data = getFileData(userFile);
    const newContact = { id: 'cnt-' + Date.now(), ...req.body, added: new Date().toISOString().split('T')[0] };
    data.contacts.push(newContact);
    fs.writeFileSync(userFile, JSON.stringify(data, null, 2));
    res.json(newContact);
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => console.log(`✦ Server running: http://localhost:${PORT}`));
// server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const archiver = require('archiver');

// Initialize express app
const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post('/generate-api', async (req, res) => {
  try {
    const workflowConfig = req.body;
    const outputDir = path.join(__dirname, 'temp_project');
    const projectName = 'generated-workflow-api';

    await fs.remove(outputDir);
    await fs.mkdir(outputDir);

    // Generate package.json with necessary dependencies
    const packageJsonContent = JSON.stringify({
      name: projectName,
      version: '1.0.0',
      description: 'Generated API from Workflow Builder',
      main: 'app.js',
      scripts: {
        start: 'node app.js'
      },
      dependencies: {
        express: '^4.17.1',
        axios: '^1.0.0',
        googleapis: '^105.0.0', // For Google Sheets
        'google-auth-library': '^7.0.0' // For Google Sheets Auth
      },
      author: 'Workflow Builder',
      license: 'ISC'
    }, null, 2);
    await fs.outputFile(path.join(outputDir, 'package.json'), packageJsonContent);

    // Generate config.js to store secrets (user must fill this in)
    const configContent = `
// config.js - STORE YOUR SECRETS HERE
// DO NOT COMMIT THIS FILE TO GIT
const path = require('path');

module.exports = {
  googleSheets: {
    // Path to your downloaded service account JSON key
    keyFilePath: path.join(__dirname, 'google-service-account.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  },
  telegram: {
    // Your Telegram Bot Token from @BotFather
    botToken: 'YOUR_TELEGRAM_BOT_TOKEN_HERE',
  },
  // Add other app secrets here
};
`;
    await fs.outputFile(path.join(outputDir, 'config.js'), configContent);


    // Generate dynamic route file (api.js) based on workflow nodes
    let apiRoutesContent = `
const express = require('express');
const router = express.Router();
const axios = require('axios');
const { google } = require('googleapis');
const { GoogleAuth } = require('google-auth-library');
const config = require('../config');

// Helper function to replace {{data}} in templates
const populateTemplate = (template, data) => {
  if (!template) return '';
  let populated = template;
  if (typeof data === 'object' && data !== null) {
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        populated = populated.replace(new RegExp(\`{{data.\${key}}}\`, 'g'), data[key]);
      }
    }
    // Fallback for generic {{data}} if not specific key is found
    populated = populated.replace(/{{data}}/g, JSON.stringify(data, null, 2));
  } else {
    populated = populated.replace(/{{data}}/g, String(data));
  }
  return populated;
};

// Central function to execute a node's logic
async function executeNode(node, inputData) {
  console.log(\`Executing node: \${node.label} (\${node.id}) with input:\`, inputData);
  let outputData = inputData;
  const configData = node.config;

  switch (node.label) {
    case 'Google Sheets': {
      if (configData.action === 'readRows') {
        try {
          const auth = new GoogleAuth({
            keyFile: config.googleSheets.keyFilePath,
            scopes: config.googleSheets.scopes,
          });
          const sheets = google.sheets({ version: 'v4', auth });
          const response = await sheets.spreadsheets.values.get({
            spreadsheetId: configData.spreadsheetId,
            range: configData.sheetName + '!' + configData.range,
          });
          console.log('[Google Sheets] Read successful.');
          outputData = response.data.values;
        } catch (error) {
          console.error('[Google Sheets] API error:', error.message);
          outputData = { status: 'error', message: 'Google Sheets API error' };
        }
      }
      break;
    }
    case 'Telegram': {
      try {
        const message = populateTemplate(configData.messageTemplate, inputData);
        console.log(\`[Telegram] Sending message to Chat ID: \${configData.chatId}\`);
        await axios.post(\`https://api.telegram.org/bot\${config.telegram.botToken}/sendMessage\`, {
          chat_id: configData.chatId,
          text: message,
        });
        outputData = { status: 'success', message: 'Telegram message sent.' };
      } catch (error) {
        console.error('[Telegram] API error:', error.message);
        outputData = { status: 'error', message: 'Telegram API error' };
      }
      break;
    }
    // Add other app cases here
    default:
      console.warn(\`[Workflow] Unknown node type: \${node.label}\`);
      break;
  }
  return outputData;
}

// Global data store and execution queue
const workflowState = {
  nodes: ${JSON.stringify(workflowConfig.nodes, null, 2)},
  edges: ${JSON.stringify(workflowConfig.edges, null, 2)},
  nextId: 0,
};

// Map nodes by ID for easy lookup
const nodesById = workflowState.nodes.reduce((acc, node) => {
  acc[node.id] = node;
  return acc;
}, {});

// Map edges for workflow flow
const edgesBySource = workflowState.edges.reduce((acc, edge) => {
  if (!acc[edge.source]) {
    acc[edge.source] = [];
  }
  acc[edge.source].push(edge.target);
  return acc;
}, {});

// Function to trigger subsequent nodes in the workflow
async function triggerNextNodes(sourceNodeId, data) {
    const nextNodeIds = edgesBySource[sourceNodeId] || [];
    for (const targetNodeId of nextNodeIds) {
        const targetNode = nodesById[targetNodeId];
        if (targetNode) {
            const outputData = await executeNode(targetNode, data);
            await triggerNextNodes(targetNodeId, outputData);
        }
    }
}


// Manual trigger for the workflow (for testing purposes)
router.post('/trigger/:startNodeId', async (req, res) => {
    const { startNodeId } = req.params;
    const initialData = req.body;
    console.log(\`Manual trigger received for node \${startNodeId} with data:\`, initialData);

    const startNode = nodesById[startNodeId];
    if (startNode) {
        const outputData = await executeNode(startNode, initialData);
        await triggerNextNodes(startNodeId, outputData);
        res.json({ message: 'Workflow triggered successfully.' });
    } else {
        res.status(404).json({ error: 'Start node not found.' });
    }
});


module.exports = router;
`;
    await fs.mkdirp(path.join(outputDir, 'routes'));
    await fs.outputFile(path.join(outputDir, 'routes', 'api.js'), apiRoutesContent);


    // 4. Generate app.js
    const appContent = `
const express = require('express');
const apiRoutes = require('./routes/api');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', apiRoutes);

app.listen(PORT, ()=> console.log(\`Generated API running on http://localhost:\${PORT}\`));
`;
    await fs.outputFile(path.join(outputDir, 'app.js'), appContent);

    // 5. Zip the folder
    const zipPath = path.join(__dirname, 'generated.zip');
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${projectName}.zip"`);
      res.download(zipPath, `${projectName}.zip`, (err) => {
        if (err) {
          console.error("Error sending file:", err);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to send generated API zip file.' });
          }
        }
        fs.remove(zipPath).catch(cleanErr => console.error("Failed to clean up zip file:", cleanErr));
        fs.remove(outputDir).catch(cleanErr => console.error("Failed to clean up temp project directory:", cleanErr));
      });
    });

    archive.on('error', (err) => {
      console.error("Archiver error:", err);
      res.status(500).json({ error: 'Failed to create zip archive.' });
    });

    archive.pipe(output);
    archive.directory(outputDir, false);
    archive.finalize();

  } catch (err) {
    console.error("API generation failed in backend:", err);
    res.status(500).json({ error: 'API generation failed due to an internal server error.' });
  }
});

app.listen(5000, () => console.log("✅ Backend running on http://localhost:5000"));

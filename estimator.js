// Global variables
let formulas = [];

// Load default formulas from embedded CSV data
const defaultFormulasCSV = `Task,Formula,Description,Unit,Category
Haul Away Services,0,Haul away and disposal services (calculated based on demolition need),Dollars,Removal and Haul Away
Cabinet Removal,linear_feet * 10,Cost to remove existing cabinets per linear foot (normal demo),Dollars,Removal and Haul Away
Countertop Removal - Laminate/Solid Surface,linear_feet * 4.5,Removal of laminate or solid surface countertops per linear foot,Dollars,Removal and Haul Away
Countertop Removal - Granite/Quartz/Tile,linear_feet * 7.5,"Removal of Granite, quartz or tile countertops per linear foot",Dollars,Removal and Haul Away
Backsplash Removal,linear_feet * 3.25,Removal of tile laminate or glass backsplash per linear foot,Dollars,Removal and Haul Away
Appliance Haul Away,quantity * 25,Haul away and dispose of or relocate appliances to a different area during installation,Dollars,Removal and Haul Away
Cabinet Installation,linear_feet * 45,Installation cost for all cabinets (base and wall combined) per linear foot,Dollars,Installation
Install Top Molding/Crown,linear_feet * 6,Install top molding (or crown) - total linear feet of all layers combined,Dollars,Installation
Install Bottom Molding/Light Rail,linear_feet * 5,Install bottom molding (or light rail) per linear foot,Dollars,Installation
Install Other Molding,linear_feet * 3.5,"Install other molding (shoe, corner, 1/4 round, etc.) per linear foot",Dollars,Installation
Countertop Installation,square_feet * 75,Cost to install countertops per square foot,Dollars,Installation
Sink Installation,150,Base cost for sink installation (single sink),Dollars,Installation
Dishwasher Installation,175,Cost to install dishwasher,Dollars,Installation
Garbage Disposal Installation,100,Cost to install garbage disposal,Dollars,Installation
Plumbing Hookup,fixtures * 125,Cost per plumbing fixture,Dollars,Installation
Electrical Outlet,outlets * 50,Cost per electrical outlet,Dollars,Installation
Lighting Installation,fixtures * 100,Cost per lighting fixture,Dollars,Installation
Backsplash Installation,square_feet * 38,Cost to install backsplash per square foot,Dollars,Installation
Paint Prep,linear_feet * 25,Cost for paint preparation per linear foot,Dollars,Installation
Cleanup,linear_feet * 13,Cleanup cost per linear foot,Dollars,Installation`;

// Parse CSV string into array of objects
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = parseCSVLine(lines[0]);
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values[0]) { // Skip empty rows
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = values[index] || '';
            });
            data.push(obj);
        }
    }

    return data;
}

// Parse a single CSV line, handling commas within quoted fields
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    
    result.push(current.trim());
    return result;
}

// Load formulas from CSV
function loadFormulas(csvText) {
    formulas = parseCSV(csvText);
    renderTaskInputs();
}

// Render task input fields based on formulas
function renderTaskInputs() {
    const container = document.getElementById('task-inputs');
    container.innerHTML = '';

    // Group formulas by category
    const categories = {};
    formulas.forEach((formula, index) => {
        // Ensure Category exists and is not empty, and not "Dollars" (which is Unit)
        let category = formula.Category || '';
        if (!category || category.trim() === '' || category === 'Dollars') {
            category = 'Other';
        }
        if (!categories[category]) {
            categories[category] = [];
        }
        categories[category].push({ formula, index });
    });

    // Define section order (Removal and Haul Away first, then others)
    const categoryOrder = ['Removal and Haul Away', 'Installation', 'Other'];
    const orderedCategories = categoryOrder.filter(cat => categories[cat]);
    const remainingCategories = Object.keys(categories).filter(cat => !categoryOrder.includes(cat));
    const allCategories = [...orderedCategories, ...remainingCategories];

    // Render each category section
    allCategories.forEach((category, catIndex) => {
        // Create section header
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'task-section';
        sectionDiv.innerHTML = `<h3 class="section-header">${category}</h3>`;
        container.appendChild(sectionDiv);

        // Sort tasks in Removal and Haul Away to maintain order: Haul Away Services first, then others in CSV order, Appliance Haul Away before Pre-Inspection
        const tasksToRender = category === 'Removal and Haul Away' 
            ? [...categories[category]].sort((a, b) => {
                const aIsHaulAway = a.formula.Task.toLowerCase().includes('haul away services');
                const bIsHaulAway = b.formula.Task.toLowerCase().includes('haul away services');
                const aIsAppliance = a.formula.Task.toLowerCase().includes('appliance haul away');
                const bIsAppliance = b.formula.Task.toLowerCase().includes('appliance haul away');
                
                // Haul Away Services first
                if (aIsHaulAway && !bIsHaulAway) return -1;
                if (!aIsHaulAway && bIsHaulAway) return 1;
                
                // Appliance Haul Away should be after Backsplash but before Pre-Inspection (which is handled separately)
                // Since Pre-Inspection is not in the formulas array, Appliance will naturally be last in the Removal section
                return 0;
            })
            : categories[category];
        
        // Render tasks in this category
        tasksToRender.forEach(({ formula, index }) => {
            const taskDiv = document.createElement('div');
            taskDiv.className = 'task-input-item';
            
            // Extract variable names from formula
            const variables = extractVariables(formula.Formula);
            
            // Check if this is Cabinet Removal task
            const isCabinetRemoval = formula.Task.toLowerCase().includes('cabinet removal');
            
            // Check if this is Haul Away Services (special handling)
            const isHaulAway = formula.Task.toLowerCase().includes('haul away services');
            
            // Check if this is Appliance Haul Away
            const isApplianceHaulAway = formula.Task.toLowerCase().includes('appliance haul away');
            
            taskDiv.innerHTML = `
                <label>${formula.Task}</label>
                <div class="description">${formula.Description}</div>
                ${isApplianceHaulAway ? `
                    <label style="display: block; margin-bottom: 5px; font-weight: 600;">How many appliances will we haul away and dispose of or relocate to a different area during the installation?</label>
                    <input type="number" 
                           id="task-${index}-quantity" 
                           data-task-index="${index}"
                           data-variable="quantity"
                           placeholder="0"
                           value="0" 
                           min="0" 
                           step="1"
                           style="width: 100px;">
                    <div style="margin-top: 5px; font-size: 0.9em; color: #666;">$25 per appliance</div>
                ` : isHaulAway ? `
                    <div style="margin-bottom: 10px;">
                        <label style="font-weight: 600; display: block; margin-bottom: 8px;">Will the customer need demolition services?</label>
                        <div style="display: flex; gap: 15px; margin-bottom: 10px;">
                            <label style="display: flex; align-items: center; cursor: pointer;">
                                <input type="radio" 
                                       name="demolition-${index}" 
                                       id="demolition-yes-${index}" 
                                       value="yes"
                                       style="margin-right: 6px; width: auto; cursor: pointer;">
                                <span>Yes ($225 per kitchen)</span>
                            </label>
                            <label style="display: flex; align-items: center; cursor: pointer;">
                                <input type="radio" 
                                       name="demolition-${index}" 
                                       id="demolition-no-${index}" 
                                       value="no"
                                       style="margin-right: 6px; width: auto; cursor: pointer;">
                                <span>No ($73 per kitchen)</span>
                            </label>
                        </div>
                        <label style="display: block; margin-top: 10px;">
                            Number of kitchens (for multiple kitchens on property):
                            <input type="number" 
                                   id="task-${index}-quantity" 
                                   data-task-index="${index}"
                                   data-variable="quantity"
                                   placeholder="1"
                                   value="1" 
                                   min="1" 
                                   step="1"
                                   style="margin-left: 8px; width: 80px;">
                        </label>
                    </div>
                ` : variables.map(variable => `
                    <input type="number" 
                           id="task-${index}-${variable}" 
                           data-task-index="${index}"
                           data-variable="${variable}"
                           placeholder="${variable.replace(/_/g, ' ')}"
                           value="0" 
                           min="0" 
                           step="0.01">
                `).join('')}
                ${isCabinetRemoval ? `
                    <div class="checkbox-group" style="margin-top: 10px;">
                        <label style="display: flex; align-items: center; cursor: pointer;">
                            <input type="checkbox" 
                                   id="careful-removal-${index}" 
                                   style="margin-right: 8px; width: auto; cursor: pointer;">
                            <span>Customer wants to keep cabinets whole (20% upcharge)</span>
                        </label>
                    </div>
                ` : ''}
            `;
            
            container.appendChild(taskDiv);
        });
        
        // After Removal and Haul Away section, add pre-inspection fee section
        if (category === 'Removal and Haul Away') {
            const preInspectionSection = document.getElementById('pre-inspection-section');
            if (preInspectionSection) {
                // Remove it from its current location if it exists elsewhere
                if (preInspectionSection.parentNode) {
                    preInspectionSection.parentNode.removeChild(preInspectionSection);
                }
                // Add it after this section
                container.appendChild(preInspectionSection);
            }
        }
    });
}

// Extract variable names from formula string
function extractVariables(formula) {
    // Match variable names (words with optional underscores)
    const matches = formula.match(/\b[a-z_][a-z0-9_]*\b/gi);
    if (!matches) return [];
    
    // Filter out JavaScript keywords and common math functions
    const keywords = ['if', 'else', 'for', 'while', 'function', 'return', 'var', 'let', 'const', 'Math', 'sqrt', 'pow', 'abs', 'round', 'floor', 'ceil'];
    return [...new Set(matches.filter(m => !keywords.includes(m) && isNaN(m)))];
}

// Evaluate formula with given variables
function evaluateFormula(formula, variables) {
    try {
        // Replace variable names with their values
        let expression = formula;
        Object.keys(variables).forEach(variable => {
            const regex = new RegExp(`\\b${variable}\\b`, 'g');
            expression = expression.replace(regex, variables[variable] || 0);
        });
        
        // Evaluate the expression (safe evaluation)
        // Note: In production, you might want to use a more secure expression evaluator
        return Function(`"use strict"; return (${expression})`)();
    } catch (error) {
        console.error('Error evaluating formula:', error);
        return 0;
    }
}

// Calculate estimate
function calculateEstimate() {
    const results = [];
    const additionalWork = [];
    let totalCost = 0;

    // Check for pre-inspection fee
    const preInspectionCheckbox = document.getElementById('pre-inspection-fee');
    if (preInspectionCheckbox && preInspectionCheckbox.checked) {
        additionalWork.push({
            description: 'Pre-Inspection Fee',
            cost: 299
        });
        totalCost += 299;
    }

    formulas.forEach((formula, index) => {
        // Special handling for Haul Away Services
        const isHaulAway = formula.Task.toLowerCase().includes('haul away services');
        
        // Check if this is Appliance Haul Away (should go to Additional Work)
        const isApplianceHaulAway = formula.Task.toLowerCase().includes('appliance haul away');
        
        let cost = 0;
        
        if (isHaulAway) {
            // Check if demolition is needed
            const demolitionYes = document.getElementById(`demolition-yes-${index}`);
            const demolitionNo = document.getElementById(`demolition-no-${index}`);
            const quantityInput = document.getElementById(`task-${index}-quantity`);
            
            if (demolitionYes && demolitionNo && quantityInput) {
                // Only calculate if a selection has been made
                if (demolitionYes.checked || demolitionNo.checked) {
                    const quantity = parseFloat(quantityInput.value) || 1;
                    const needsDemolition = demolitionYes.checked;
                    const rate = needsDemolition ? 225 : 73;
                    cost = quantity * rate;
                }
            }
        } else {
            const variables = extractVariables(formula.Formula);
            const variableValues = {};
            
            // Get values for each variable
            variables.forEach(variable => {
                const input = document.getElementById(`task-${index}-${variable}`);
                if (input) {
                    variableValues[variable] = parseFloat(input.value) || 0;
                }
            });
            
            // Calculate cost for this task
            cost = evaluateFormula(formula.Formula, variableValues);
        }
        
        // Check if this is Cabinet Removal and if careful removal is selected
        const isCabinetRemoval = formula.Task.toLowerCase().includes('cabinet removal');
        if (isCabinetRemoval && cost > 0) {
            const carefulCheckbox = document.getElementById(`careful-removal-${index}`);
            if (carefulCheckbox && carefulCheckbox.checked) {
                // Calculate 20% upcharge (only the additional amount)
                const upcharge = cost * 0.2;
                additionalWork.push({
                    description: 'Upcharge to carefully remove cabinets',
                    cost: upcharge
                });
                totalCost += upcharge;
            }
        }
        
        // If Appliance Haul Away, add to Additional Work instead of regular results
        if (isApplianceHaulAway && cost > 0) {
            additionalWork.push({
                description: 'Haul away and dispose of or relocate appliances to a different area during installation',
                cost: cost
            });
            totalCost += cost;
        } else if (cost > 0 && !isApplianceHaulAway) {
            // Add to regular results if not Appliance Haul Away
            results.push({
                task: formula.Task,
                cost: cost
            });
            totalCost += cost;
        }
    });

    displayResults(results, additionalWork, totalCost);
}

// Display results
function displayResults(results, additionalWork, totalCost) {
    const resultsContainer = document.getElementById('task-results');
    const totalCostEl = document.getElementById('total-cost');

    if (results.length === 0 && additionalWork.length === 0) {
        resultsContainer.innerHTML = '<p class="placeholder">No tasks with values entered</p>';
        totalCostEl.textContent = '$0.00';
        return;
    }

    let html = '';
    
    // Regular tasks
    if (results.length > 0) {
        html += results.map(result => `
            <div class="task-result-item">
                <div>
                    <div class="task-name">${result.task}</div>
                </div>
                <div class="task-cost">$${result.cost.toFixed(2)}</div>
            </div>
        `).join('');
    }
    
    // Additional work section
    if (additionalWork.length > 0) {
        html += '<div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #ddd;">';
        html += '<h3 style="color: #667eea; margin-bottom: 10px; font-size: 1.1em;">Additional Work</h3>';
        html += additionalWork.map(item => `
            <div class="task-result-item" style="border-left-color: #ffc107;">
                <div>
                    <div class="task-name">${item.description}</div>
                </div>
                <div class="task-cost">$${item.cost.toFixed(2)}</div>
            </div>
        `).join('');
        html += '<div style="margin-top: 10px; padding: 10px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px; font-size: 0.85em; color: #856404;">';
        html += '<strong>Disclaimer:</strong> We do not guarantee cabinets will be able to be removed whole.';
        html += '</div>';
        html += '</div>';
    }
    
    resultsContainer.innerHTML = html;
    totalCostEl.textContent = `$${totalCost.toFixed(2)}`;
}

// Reset form
function resetForm() {
    document.querySelectorAll('#task-inputs input[type="number"]').forEach(input => {
        input.value = 0;
    });
    // Reset pre-inspection fee checkbox to checked
    const preInspectionCheckbox = document.getElementById('pre-inspection-fee');
    if (preInspectionCheckbox) {
        preInspectionCheckbox.checked = true;
    }
    // Reset haul away radio buttons
    document.querySelectorAll('input[type="radio"][name^="demolition-"]').forEach(radio => {
        radio.checked = false;
    });
    // Reset haul away quantity to 1
    document.querySelectorAll('input[id*="quantity"]').forEach(input => {
        if (input.id.includes('quantity')) {
            input.value = 1;
        }
    });
    document.getElementById('task-results').innerHTML = '<p class="placeholder">Enter project details and click "Calculate Estimate"</p>';
    document.getElementById('total-cost').textContent = '$0.00';
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Load default formulas
    loadFormulas(defaultFormulasCSV);

    // File input handler
    document.getElementById('csv-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                loadFormulas(event.target.result);
            };
            reader.readAsText(file);
        }
    });

    // Load default button
    document.getElementById('load-default').addEventListener('click', () => {
        loadFormulas(defaultFormulasCSV);
        document.getElementById('csv-file').value = '';
    });

    // Calculate button
    document.getElementById('calculate-btn').addEventListener('click', calculateEstimate);

    // Reset button
    document.getElementById('reset-btn').addEventListener('click', resetForm);
});


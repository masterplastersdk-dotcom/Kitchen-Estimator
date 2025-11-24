# Kitchen Labor Estimator

A simple, web-based labor cost estimator for small kitchen projects. This tool reads formulas from a CSV file and calculates labor hours and costs based on project inputs.

## Features

- 📊 Load custom formulas from CSV files
- 🔢 Automatic calculation based on project measurements
- 💰 Real-time cost estimation
- 📱 Responsive design for desktop and mobile
- 🎨 Clean, modern interface

## How to Use

1. **Open the Application**
   - Navigate to: `C:\Users\mrsbr\Documents\KitchenEstimator\`
   - Double-click `index.html` to open it in your web browser
   - No installation or server required!

2. **Set Your Hourly Rate**
   - Enter your labor rate in the "Hourly Labor Rate" field (default: $50/hour)

3. **Load Formulas**
   - **Option A**: Use the default formulas (click "Use Default Formulas")
   - **Option B**: Load your own CSV file (click "Choose File" and select your formulas CSV)

4. **Enter Project Details**
   - Fill in the measurements for each task (e.g., linear feet, square feet, number of fixtures)
   - Leave fields at 0 for tasks you're not performing

5. **Calculate Estimate**
   - Click "Calculate Estimate" to see the results
   - View individual task hours and costs
   - See the total labor hours and total cost

6. **Reset**
   - Click "Reset" to clear all inputs and start over

## CSV File Format

The CSV file should have the following columns:

- **Task**: Name of the labor task
- **Formula**: Mathematical formula using variable names (e.g., `linear_feet * 2.5`)
- **Description**: Description of what the task includes
- **Unit**: Unit of measurement (for reference)

### Example CSV Format:

```csv
Task,Formula,Description,Unit
Base Cabinet Installation,linear_feet * 2.5,Installation time for base cabinets per linear foot,Hours
Wall Cabinet Installation,linear_feet * 2.0,Installation time for wall cabinets per linear foot,Hours
Countertop Installation,square_feet * 1.5,Time to install countertops per square foot,Hours
```

### Formula Variables

- Use descriptive variable names (e.g., `linear_feet`, `square_feet`, `fixtures`)
- Variables can include underscores (e.g., `linear_feet`)
- Formulas support basic math operations: `+`, `-`, `*`, `/`, `()`
- Examples:
  - `linear_feet * 2.5`
  - `(square_feet * 1.5) + 2`
  - `fixtures * 1.25`

## Customizing Formulas

Edit `labor_formulas.csv` to add, modify, or remove formulas:

1. Open `labor_formulas.csv` in Excel or a text editor
2. Add new rows with your formulas
3. Save the file
4. Load it in the application using the file input

## Files Included

- `index.html` - Main application interface
- `estimator.js` - Calculation logic and CSV parsing
- `styles.css` - Styling and layout
- `labor_formulas.csv` - Default formulas file
- `README.md` - This file

## Browser Compatibility

Works in all modern browsers:
- Chrome
- Firefox
- Safari
- Edge

## Notes

- All calculations are done client-side (no data is sent to any server)
- Formulas are evaluated safely using JavaScript
- You can customize the formulas to match your specific labor rates and project types


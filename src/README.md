# Insight Pro - Professional Data Analytics Platform

A comprehensive data analytics platform with Excel file upload, MySQL database connectivity, custom SQL queries, and advanced visualization capabilities.

## 🚀 Features Implemented

### Core Features
✅ **Excel File Upload** - Drag & drop Excel files (.xlsx, .xls) with automatic parsing  
✅ **MySQL Database Connection** - Connect to remote MySQL databases  
✅ **Custom SQL Query Editor** - Write and execute custom SQL queries  

### Data Visualization
✅ **Multiple Chart Types**:
- Bar Chart
- Line Chart
- Area Chart
- Pie Chart
- Radar Chart
- Scatter Plot
- Composed Chart (Bar + Line)
- Funnel Chart
- Treemap

✅ **Chart Customization**:
- Bar width and color
- Line width and color
- Area opacity
- Grid opacity toggle
- Animation duration
- Pie chart inner/outer radius

✅ **Chart Features**:
- Fullscreen mode
- Download charts as PNG
- Dynamic axis selection
- Real-time customization

### Data Management
✅ **Data Filtering & Search**:
- Global search across all columns
- Advanced filters with multiple operators (equals, contains, greater than, etc.)
- Multiple filter rules
- Real-time filtering

✅ **Data Transformation**:
- Remove duplicates
- Handle missing values (remove rows, fill with zero, fill with mean)
- Sort by any column (ascending/descending)

✅ **Interactive Data Table**:
- Sortable columns
- Pagination (10, 25, 50, 100 rows per page)
- Column visibility toggle
- Double-click to edit cells
- Freeze headers

### Advanced Analytics
✅ **Trend Analysis**:
- Linear regression
- Trend direction detection
- Future value predictions
- Trend strength analysis

✅ **Correlation Matrix**:
- Pearson correlation between all numeric columns
- Color-coded correlation strength
- Easy-to-read matrix format

✅ **Outlier Detection**:
- IQR (Interquartile Range) method
- Automatic outlier identification
- Lower/upper bound calculation

✅ **Moving Averages**:
- 5-period moving average
- Difference from current value
- Trend smoothing

### Export & Reporting
✅ **Multiple Export Formats**:
- Export to CSV
- Export to Excel (with statistics sheet)
- Export PDF Report (with charts and statistics)
- Export individual charts as PNG

### Dashboard Management
✅ **Save & Load Dashboards**:
- Save current dashboard configuration
- Load previously saved dashboards
- Delete saved dashboards
- Stored in Supabase backend

### Theme System
✅ **5 Professional Themes**:
- Light Mode
- Dark Mode (default)
- Pro Mode (golden accents)
- Glassmorphic
- Material Design

### Additional Features
✅ Professional branding with "Insight Pro" (golden "Pro")  
✅ Comprehensive statistics table  
✅ Data preview with first 10/100 rows  
✅ Summary cards (total rows, columns, file size)  
✅ Professional footer with contact info  
✅ Responsive design  
✅ Toast notifications for all actions  
✅ Loading states and error handling  

## 🗄️ Database Setup with db4free.net

Since you've created a database on db4free.net, here's how to connect:

### Connection Details

Fill in these values in the "Connect to MySQL" tab:

- **Host**: `db4free.net`
- **Port**: `3306`
- **Database**: `[your_database_name]` (the name you chose during registration)
- **Username**: `[your_username]` (the username you chose)
- **Password**: `[your_password]` (the password you created)

### Example
```
Host: db4free.net
Port: 3306
Database: myinsightdb
Username: johndoe123
Password: MySecurePass123
```

### Creating Sample Tables

If your database is empty, you can create sample tables using phpMyAdmin on db4free.net:

```sql
CREATE TABLE sales_data (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product VARCHAR(100),
  sales INT,
  revenue DECIMAL(10,2),
  region VARCHAR(50),
  date DATE
);

INSERT INTO sales_data (product, sales, revenue, region, date) VALUES
('Product A', 150, 4500.00, 'North', '2024-01-15'),
('Product B', 200, 8000.00, 'South', '2024-01-16'),
('Product C', 180, 5400.00, 'East', '2024-01-17'),
('Product A', 220, 6600.00, 'West', '2024-01-18'),
('Product B', 190, 7600.00, 'North', '2024-01-19');
```

## 📊 How to Use

### 1. Upload Excel File
1. Click on "Upload Excel File" tab
2. Drag and drop your Excel file or click to browse
3. Data will be automatically visualized

### 2. Connect to MySQL Database
1. Click on "Connect to MySQL" tab
2. Enter your db4free.net credentials
3. Click "Connect to Database"
4. Select a table to visualize

### 3. Execute Custom SQL Queries
1. Connect to database first
2. Click on "SQL Query" tab
3. Write your SQL query
4. Click "Execute Query"
5. Results will be visualized in the dashboard

### 4. Use Advanced Features

#### Filtering Data
- Click "Filters" button
- Add filter rules
- Use global search to search across all columns

#### Transforming Data
- Click "Transform Data" button
- Remove duplicates
- Handle missing values
- Sort by any column

#### Exporting Data
- Click "Export" dropdown
- Choose format (CSV, Excel, PDF, Chart PNG)
- File will download automatically

#### Saving Dashboards
- Click "Save Dashboard"
- Enter a name
- Dashboard configuration is saved
- Load anytime using "Load Dashboard"

#### Advanced Analytics
- View trend analysis for predictions
- Check correlation matrix for relationships
- Detect outliers automatically
- Analyze moving averages

## 🎨 Theme Customization

Click the theme button in the navbar to switch between:
- **Light**: Clean white background
- **Dark**: Professional dark theme (default)
- **Pro**: Golden accents with premium feel
- **Glassmorphic**: Modern glass effect
- **Material Design**: Google Material style

## 🛠️ Technical Stack

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS v4.0
- **Charts**: Recharts
- **UI Components**: Shadcn/ui
- **Backend**: Supabase Edge Functions (Deno + Hono)
- **Database**: Supabase KV Store + MySQL
- **File Processing**: xlsx (SheetJS)
- **PDF Generation**: jsPDF + autotable
- **Image Export**: html-to-image

## 📝 Notes

- All data processing happens client-side for Excel files
- MySQL credentials are not stored, only used for connection
- Dashboard configurations are stored in Supabase KV store
- Charts support up to 50 data points for optimal performance
- All exports maintain the current theme styling

## 🐛 Troubleshooting

### MySQL Connection Issues
- Ensure database is publicly accessible (not localhost)
- Check that port 3306 is not blocked
- Verify credentials are correct
- For db4free.net, use `db4free.net` as host (not IP)

### Excel Upload Issues
- Ensure file is .xlsx or .xls format
- File must contain data in the first sheet
- Headers should be in the first row

### Performance
- Large datasets (>10,000 rows) may slow down
- Use filters to reduce displayed data
- Charts display first 50 rows by default

## 🚀 Future Enhancements (Potential)

- AI-powered insights
- Real-time data refresh from database
- Pivot table builder
- Email alerts for threshold breaches
- User authentication and personal dashboards
- Collaborative features
- Dashboard embedding
- API integrations

---

**Built with ❤️ for professional data analysis**

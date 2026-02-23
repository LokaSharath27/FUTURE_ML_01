import pandas as pd
import os

def preprocess_raw_data():
    raw_path = 'c:/Users/Admin/OneDrive/Desktop/Task1/rawdata/Online Retail.xlsx'
    processed_path = 'c:/Users/Admin/OneDrive/Desktop/Task1/processed_daily_sales.csv'
    
    print(f"📂 Reading large Excel file: {raw_path}...")
    # Read columns needed for multiple professional charts
    df = pd.read_excel(raw_path, usecols=['Quantity', 'UnitPrice', 'InvoiceDate', 'CustomerID', 'Country'])
    
    print("🧹 Cleaning and enriching...")
    df = df.dropna(subset=['CustomerID'])
    df['Revenue'] = df['Quantity'] * df['UnitPrice']
    df = df[df['Quantity'] > 0]
    
    # Enrichment
    df['Date'] = pd.to_datetime(df['InvoiceDate'])
    df['DayOfWeek'] = df['Date'].dt.day_name()
    df['MonthName'] = df['Date'].dt.month_name()
    df['DateOnly'] = df['Date'].dt.date
    
    # We want a few datasets:
    # 1. Daily Revenue (for forecasting)
    # 2. Country Revenue
    # 3. Day of Week Average
    
    print("📊 Generating multi-dimensional processed file...")
    # For simplicity, we save a enriched version that is still smaller than the original but has the categorical data
    # Filter only relevant columns to keep CSV light
    processed_df = df[['DateOnly', 'Revenue', 'Country', 'DayOfWeek', 'MonthName']]
    
    processed_df.to_csv(processed_path, index=False)
    print(f"✅ Multi-dimensional data saved to: {processed_path}")

if __name__ == "__main__":
    preprocess_raw_data()

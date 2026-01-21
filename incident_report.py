
import json
from datetime import datetime

def generate_safety_report(incidents):
    """
    Analyzes emergency incidents and generates a formatted report.
    """
    print("="*40)
    print("SAFE CIRCLE - EMERGENCY INCIDENT REPORT")
    print(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*40)
    
    total_incidents = len(incidents)
    if total_incidents == 0:
        print("No incidents reported in this period.")
        return

    print(f"Total Alerts Triggered: {total_incidents}")
    print("-" * 20)

    # Categorize by user
    user_counts = {}
    for incident in incidents:
        name = incident.get('user', 'Unknown')
        user_counts[name] = user_counts.get(name, 0) + 1

    print("Alerts by User:")
    for user, count in user_counts.items():
        print(f" - {user}: {count} times")

    print("-" * 20)
    print("Summary Analysis:")
    if total_incidents > 5:
        print("CRITICAL: High volume of alerts detected. Increase patrol frequency.")
    else:
        print("NORMAL: System operating within safe parameters.")
    
    print("="*40)

# Mock Data simulating what the frontend might send
mock_incidents = [
    {"user": "Alice", "time": "2026-01-18 14:30", "type": "SOS"},
    {"user": "Bob", "time": "2026-01-18 16:15", "type": "SOS"},
    {"user": "Alice", "time": "2026-01-19 09:00", "type": "SOS"},
    {"user": "Charlie", "time": "2026-01-19 11:20", "type": "SOS"}
]

if __name__ == "__main__":
    generate_safety_report(mock_incidents)

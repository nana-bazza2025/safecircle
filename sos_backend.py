
import json
import time

def simulate_sos_alert(user_data_path):
    """
    Simulates a Python backend handling an SOS alert.
    In a real system, this would trigger a Twilio SMS or Phone Call.
    """
    try:
        # Simulate reading the 'database' (local storage equivalent)
        with open('emergency_log.txt', 'a') as log:
            log.write(f"\n--- EMERGENCY SIGNAL RECEIVED at {time.ctime()} ---\n")
            log.write(f"USER: {user_data_path['name']}\n")
            log.write(f"PRIMARY CONTACT: {user_data_path['contact']['name']}\n")
            log.write(f"DIALING NUMBER: {user_data_path['contact']['detail']}\n")
            log.write(f"STATUS: Dispatching help to GPS coordinates...\n")
            log.write("-" * 40 + "\n")
        
        print(f"Python Backend: SOS Signal sent for {user_data_path['name']}")
        print(f"Connecting to Gateway... Dialing {user_data_path['contact']['detail']}")
        
    except Exception as e:
        print(f"Error in Python SOS handler: {e}")

# Example Usage (Simulation)
if __name__ == "__main__":
    # This data would come from the frontend via an API call
    mock_user = {
        "name": "Hauwa",
        "contact": {
            "name": "Parent",
            "detail": "08036161672"
        }
    }
    simulate_sos_alert(mock_user)

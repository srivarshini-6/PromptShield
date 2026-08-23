import datetime
import json
import sqlite3

HISTORY_PAGE_2 = [
  { 'eventId': 'EVT-013', 'date': 'Aug 21', 'time': '02:00 PM', 'destination': 'internal.company.com', 'destinationType': 'INTERNAL', 'threatType': 'DATABASE URL', 'risk': 'HIGH', 'score': 58, 'action': 'MASK', 'policy': 'Source Code Protection', 'auto': '—' },
  { 'eventId': 'EVT-014', 'date': 'Aug 21', 'time': '03:30 PM', 'destination': 'unknown-site.com', 'destinationType': 'UNTRUSTED', 'threatType': 'CONFIDENTIAL INFO', 'risk': 'HIGH', 'score': 75, 'action': 'BLOCK', 'policy': 'Confidential Information Protection', 'auto': 'TRIGGERED' },
  { 'eventId': 'EVT-015', 'date': 'Aug 21', 'time': '11:10 AM', 'destination': 'perplexity.ai', 'destinationType': 'EXTERNAL_AI', 'threatType': 'API KEY', 'risk': 'CRITICAL', 'score': 95, 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'eventId': 'EVT-016', 'date': 'Aug 21', 'time': '08:30 AM', 'destination': 'chat.openai.com', 'destinationType': 'EXTERNAL_AI', 'threatType': 'SAFE', 'risk': 'LOW', 'score': 4, 'action': 'ALLOW', 'policy': 'Default Allow', 'auto': '—' },
  { 'eventId': 'EVT-017', 'date': 'Aug 21', 'time': '01:00 PM', 'destination': 'claude.ai', 'destinationType': 'EXTERNAL_AI', 'threatType': 'SAFE', 'risk': 'LOW', 'score': 6, 'action': 'ALLOW', 'policy': 'Default Allow', 'auto': '—' },
  { 'eventId': 'EVT-018', 'date': 'Aug 21', 'time': '04:45 PM', 'destination': 'gemini.google.com', 'destinationType': 'EXTERNAL_AI', 'threatType': 'EMAIL ADDRESS', 'risk': 'MEDIUM', 'score': 44, 'action': 'MASK', 'policy': 'Personal Data Protection', 'auto': '—' },
  { 'eventId': 'EVT-019', 'date': 'Aug 20', 'time': '09:00 AM', 'destination': 'chat.openai.com', 'destinationType': 'EXTERNAL_AI', 'threatType': 'ACCESS TOKEN', 'risk': 'CRITICAL', 'score': 92, 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'eventId': 'EVT-020', 'date': 'Aug 20', 'time': '10:20 AM', 'destination': 'gemini.google.com', 'destinationType': 'EXTERNAL_AI', 'threatType': 'SAFE', 'risk': 'LOW', 'score': 5, 'action': 'ALLOW', 'policy': 'Default Allow', 'auto': '—' },
  { 'eventId': 'EVT-021', 'date': 'Aug 20', 'time': '11:40 AM', 'destination': 'claude.ai', 'destinationType': 'EXTERNAL_AI', 'threatType': 'PHONE NUMBER', 'risk': 'MEDIUM', 'score': 41, 'action': 'MASK', 'policy': 'Personal Data Protection', 'auto': '—' },
  { 'eventId': 'EVT-022', 'date': 'Aug 20', 'time': '02:10 PM', 'destination': 'unknown-analytics.io', 'destinationType': 'UNTRUSTED', 'threatType': 'CONFIDENTIAL INFO', 'risk': 'HIGH', 'score': 76, 'action': 'BLOCK', 'policy': 'Confidential Information Protection', 'auto': 'TRIGGERED' },
  { 'eventId': 'EVT-023', 'date': 'Aug 20', 'time': '03:55 PM', 'destination': 'chat.openai.com', 'destinationType': 'EXTERNAL_AI', 'threatType': 'PASSWORD', 'risk': 'CRITICAL', 'score': 94, 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'eventId': 'EVT-024', 'date': 'Aug 20', 'time': '04:30 PM', 'destination': 'jira.acme.com', 'destinationType': 'APPROVED', 'threatType': 'SAFE', 'risk': 'LOW', 'score': 5, 'action': 'ALLOW', 'policy': 'Default Allow', 'auto': '—' }
]

DESTINATIONS = [
  { 'destination': 'chat.openai.com', 'destinationType': 'EXTERNAL_AI' },
  { 'destination': 'claude.ai', 'destinationType': 'EXTERNAL_AI' },
  { 'destination': 'gemini.google.com', 'destinationType': 'EXTERNAL_AI' },
  { 'destination': 'perplexity.ai', 'destinationType': 'EXTERNAL_AI' },
  { 'destination': 'internal.company.com', 'destinationType': 'INTERNAL' },
  { 'destination': 'wiki.internal.net', 'destinationType': 'INTERNAL' },
  { 'destination': 'jira.acme.com', 'destinationType': 'APPROVED' },
  { 'destination': 'slack.com', 'destinationType': 'APPROVED' },
  { 'destination': 'unknown-site.com', 'destinationType': 'UNTRUSTED' },
  { 'destination': 'unknown-analytics.io', 'destinationType': 'UNTRUSTED' }
]

THREAT_PROFILES = [
  { 'threatType': 'SAFE', 'risk': 'LOW', 'scoreRange': (2, 10), 'action': 'ALLOW', 'policy': 'Default Allow', 'auto': '—' },
  { 'threatType': 'EMAIL ADDRESS', 'risk': 'MEDIUM', 'scoreRange': (35, 48), 'action': 'MASK', 'policy': 'Personal Data Protection', 'auto': '—' },
  { 'threatType': 'PHONE NUMBER', 'risk': 'MEDIUM', 'scoreRange': (35, 48), 'action': 'MASK', 'policy': 'Personal Data Protection', 'auto': '—' },
  { 'threatType': 'DATABASE URL', 'risk': 'HIGH', 'scoreRange': (55, 65), 'action': 'MASK', 'policy': 'Source Code Protection', 'auto': '—' },
  { 'threatType': 'SOURCE CODE SECRET', 'risk': 'HIGH', 'scoreRange': (60, 70), 'action': 'MASK', 'policy': 'Source Code Protection', 'auto': '—' },
  { 'threatType': 'CONFIDENTIAL INFO', 'risk': 'HIGH', 'scoreRange': (70, 80), 'action': 'BLOCK', 'policy': 'Confidential Information Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'JWT TOKEN', 'risk': 'CRITICAL', 'scoreRange': (85, 96), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'API KEY', 'risk': 'CRITICAL', 'scoreRange': (88, 97), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'PRIVATE KEY', 'risk': 'CRITICAL', 'scoreRange': (90, 98), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'AWS CREDENTIAL', 'risk': 'CRITICAL', 'scoreRange': (90, 99), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'PASSWORD', 'risk': 'CRITICAL', 'scoreRange': (88, 96), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' },
  { 'threatType': 'ACCESS TOKEN', 'risk': 'CRITICAL', 'scoreRange': (88, 96), 'action': 'BLOCK', 'policy': 'Credential Protection', 'auto': 'TRIGGERED' }
]

TIMES = ['08:15 AM', '09:05 AM', '10:20 AM', '11:40 AM', '12:30 PM', '01:15 PM', '02:45 PM', '03:30 PM', '04:10 PM', '05:00 PM']
DATES = ['Aug 22', 'Aug 21', 'Aug 20', 'Aug 19', 'Aug 18', 'Aug 17', 'Aug 16', 'Aug 15']

def seededPick(arr, seed):
    return arr[seed % len(arr)]

def parse_datetime(date_str, time_str):
    months = {"Jan": 1, "Feb": 2, "Mar": 3, "Apr": 4, "May": 5, "Jun": 6, "Jul": 7, "Aug": 8, "Sep": 9, "Oct": 10, "Nov": 11, "Dec": 12}
    parts = date_str.split()
    month = months[parts[0]]
    day = int(parts[1])
    
    time_parts = time_str.split()
    hm = time_parts[0].split(":")
    hour = int(hm[0])
    minute = int(hm[1])
    if time_parts[1] == "PM" and hour < 12:
        hour += 12
    elif time_parts[1] == "AM" and hour == 12:
        hour = 0
    return datetime.datetime(2026, month, day, hour, minute)

def build_generated_event(index):
    dest = seededPick(DESTINATIONS, index * 7 + 3)
    profile = seededPick(THREAT_PROFILES, index * 5 + 1)
    min_score, max_score = profile['scoreRange']
    score = min_score + ((index * 13) % (max_score - min_score + 1))
    date_str = seededPick(DATES, index * 3)
    time_str = seededPick(TIMES, index * 9 + 2)
    return {
        'eventId': f"EVT-{str(index + 1).zfill(3)}",
        'date': date_str,
        'time': time_str,
        'destination': dest['destination'],
        'destinationType': dest['destinationType'],
        'threatType': profile['threatType'],
        'risk': profile['risk'],
        'score': score,
        'action': profile['action'],
        'policy': profile['policy'],
        'auto': profile['auto']
    }

def main():
    conn = sqlite3.connect('promptshield.db')
    cursor = conn.cursor()
    
    # Recreate tables to ensure schema is synchronized
    # (Base.metadata.create_all would normally do this, but running python main.py creates it automatically)
    # Let's delete existing data in security_events to start fresh
    cursor.execute("DELETE FROM security_events")
    
    events = []
    total_events = 75
    
    for i in range(total_events):
        page_start = 12
        if i >= page_start and i < page_start + len(HISTORY_PAGE_2):
            events.append(HISTORY_PAGE_2[i - page_start])
        else:
            events.append(build_generated_event(i))
            
    # Insert in reverse order of datetime so that incremental IDs align with dates, or keep exact sorting.
    # In SQLite, id will auto-increment.
    for event in events:
        # Map values to database columns
        # data_type should map to lower case threat type
        data_type = event['threatType'].lower().replace(" ", "_")
        action = event['action'].lower()
        risk_level = event['risk'].lower()
        
        # event_metadata will store original values for exact frontend recreation
        meta = {
            "original_threat": event['threatType'],
            "original_risk": event['risk'],
            "original_action": event['action'],
            "original_policy": event['policy'],
            "original_score": event['score'],
            "original_auto": event['auto']
        }
        
        dt = parse_datetime(event['date'], event['time'])
        dt_str = dt.strftime('%Y-%m-%d %H:%M:%S')
        
        cursor.execute("""
            INSERT INTO security_events (
                data_type, action, risk_level, destination_domain, destination_type, 
                detection_count, safe_summary, event_metadata, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data_type, action, risk_level, event['destination'], event['destinationType'].lower(),
            1, f"Security audit finding: {event['threatType']}", json.dumps(meta), dt_str
        ))
        
    conn.commit()
    cursor.execute("SELECT COUNT(*) FROM security_events")
    print(f"Successfully seeded database! Total rows in security_events: {cursor.fetchone()[0]}")
    conn.close()

if __name__ == '__main__':
    main()

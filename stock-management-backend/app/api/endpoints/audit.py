from fastapi import APIRouter, Depends
from typing import List, Optional
from ...core.security import verify_token, require_role
from ...core.database import audit_logs_db, users_db
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/logs")
async def get_audit_logs(
    days: int = 30,
    entity_type: Optional[str] = None,
    action: Optional[str] = None,
    current_user = Depends(require_role(["admin", "manager", "auditor"]))
):
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    logs = [
        log for log in audit_logs_db 
        if datetime.fromisoformat(log["timestamp"]) >= cutoff_date
    ]
    
    if entity_type:
        logs = [log for log in logs if log["entity_type"] == entity_type]
    
    if action:
        logs = [log for log in logs if log["action"] == action]
    
    enriched_logs = []
    for log in logs:
        user = next((u for u in users_db if u["id"] == log["user_id"]), None)
        enriched_log = log.copy()
        enriched_log["user"] = user
        enriched_logs.append(enriched_log)
    
    return sorted(enriched_logs, key=lambda x: x["timestamp"], reverse=True)

@router.get("/user-activity/{user_id}")
async def get_user_activity(
    user_id: str,
    days: int = 30,
    current_user = Depends(require_role(["admin", "manager", "auditor"]))
):
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    user_logs = [
        log for log in audit_logs_db 
        if (log["user_id"] == user_id and 
            datetime.fromisoformat(log["timestamp"]) >= cutoff_date)
    ]
    
    activity_stats = {
        "total_actions": len(user_logs),
        "actions_by_type": {},
        "actions_by_day": {}
    }
    
    for log in user_logs:
        action = log["action"]
        activity_stats["actions_by_type"][action] = activity_stats["actions_by_type"].get(action, 0) + 1
        
        day = datetime.fromisoformat(log["timestamp"]).date().isoformat()
        activity_stats["actions_by_day"][day] = activity_stats["actions_by_day"].get(day, 0) + 1
    
    return {
        "user_id": user_id,
        "period_days": days,
        "stats": activity_stats,
        "logs": sorted(user_logs, key=lambda x: x["timestamp"], reverse=True)
    }

@router.get("/security-events")
async def get_security_events(
    days: int = 30,
    current_user = Depends(require_role(["admin", "auditor"]))
):
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    security_actions = [
        "LOGIN_SUCCESS", "LOGIN_FAILED", "LOGOUT", 
        "USER_CREATED", "USER_UPDATED", "USER_DELETED",
        "MOVEMENT_APPROVED", "MOVEMENT_REJECTED"
    ]
    
    security_logs = [
        log for log in audit_logs_db 
        if (log["action"] in security_actions and 
            datetime.fromisoformat(log["timestamp"]) >= cutoff_date)
    ]
    
    enriched_logs = []
    for log in security_logs:
        user = next((u for u in users_db if u["id"] == log["user_id"]), None)
        enriched_log = log.copy()
        enriched_log["user"] = user
        enriched_logs.append(enriched_log)
    
    return sorted(enriched_logs, key=lambda x: x["timestamp"], reverse=True)

@router.get("/compliance-report")
async def get_compliance_report(
    days: int = 30,
    current_user = Depends(require_role(["admin", "manager", "auditor"]))
):
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    recent_logs = [
        log for log in audit_logs_db 
        if datetime.fromisoformat(log["timestamp"]) >= cutoff_date
    ]
    
    compliance_checks = {
        "segregation_of_duties": check_segregation_of_duties(recent_logs),
        "approval_workflows": check_approval_workflows(recent_logs),
        "audit_trail_completeness": check_audit_trail_completeness(recent_logs),
        "access_controls": check_access_controls(recent_logs)
    }
    
    total_checks = len(compliance_checks)
    passed_checks = sum(1 for check in compliance_checks.values() if check["status"] == "compliant")
    compliance_score = (passed_checks / total_checks) * 100
    
    return {
        "period_days": days,
        "compliance_score": round(compliance_score, 1),
        "checks": compliance_checks,
        "recommendations": generate_compliance_recommendations(compliance_checks)
    }

def check_segregation_of_duties(logs):
    """Vérifie la séparation des tâches"""
    violations = []
    
    for log in logs:
        if log["action"] == "MOVEMENT_APPROVED":
            movement_id = log["entity_id"]
            approver_id = log["user_id"]
            
            creation_log = next((l for l in logs if l["action"] == "MOVEMENT_CREATED" and l["entity_id"] == movement_id), None)
            if creation_log and creation_log["user_id"] == approver_id:
                violations.append({
                    "movement_id": movement_id,
                    "user_id": approver_id,
                    "timestamp": log["timestamp"]
                })
    
    return {
        "status": "compliant" if not violations else "non_compliant",
        "violations": violations,
        "description": "Séparation des tâches entre création et approbation"
    }

def check_approval_workflows(logs):
    """Vérifie que les workflows d'approbation sont respectés"""
    movement_logs = [log for log in logs if log["action"] in ["MOVEMENT_CREATED", "MOVEMENT_APPROVED"]]
    
    unapproved_movements = []
    for log in movement_logs:
        if log["action"] == "MOVEMENT_CREATED":
            movement_id = log["entity_id"]
            approval_log = next((l for l in movement_logs if l["action"] == "MOVEMENT_APPROVED" and l["entity_id"] == movement_id), None)
            if not approval_log:
                unapproved_movements.append(movement_id)
    
    return {
        "status": "compliant" if not unapproved_movements else "attention_required",
        "unapproved_count": len(unapproved_movements),
        "description": "Respect des workflows d'approbation"
    }

def check_audit_trail_completeness(logs):
    """Vérifie la complétude de la piste d'audit"""
    required_actions = ["LOGIN_SUCCESS", "MOVEMENT_CREATED", "PRODUCT_CREATED", "USER_CREATED"]
    logged_actions = set(log["action"] for log in logs)
    
    missing_actions = [action for action in required_actions if action not in logged_actions]
    
    return {
        "status": "compliant" if not missing_actions else "attention_required",
        "missing_actions": missing_actions,
        "description": "Complétude de la piste d'audit"
    }

def check_access_controls(logs):
    """Vérifie les contrôles d'accès"""
    failed_logins = [log for log in logs if log["action"] == "LOGIN_FAILED"]
    
    failed_attempts = {}
    for log in failed_logins:
        email = log["details"].get("email", "unknown")
        failed_attempts[email] = failed_attempts.get(email, 0) + 1
    
    suspicious_activity = {email: count for email, count in failed_attempts.items() if count > 5}
    
    return {
        "status": "compliant" if not suspicious_activity else "attention_required",
        "suspicious_activity": suspicious_activity,
        "description": "Contrôles d'accès et détection d'activités suspectes"
    }

def generate_compliance_recommendations(checks):
    """Génère des recommandations basées sur les vérifications de conformité"""
    recommendations = []
    
    if checks["segregation_of_duties"]["status"] == "non_compliant":
        recommendations.append("Renforcer la séparation des tâches - empêcher l'auto-approbation des mouvements")
    
    if checks["approval_workflows"]["status"] == "attention_required":
        recommendations.append("Vérifier que tous les mouvements importants sont approuvés selon les procédures")
    
    if checks["access_controls"]["status"] == "attention_required":
        recommendations.append("Surveiller les tentatives de connexion échouées et renforcer la sécurité des comptes")
    
    if not recommendations:
        recommendations.append("Tous les contrôles internes fonctionnent correctement")
    
    return recommendations

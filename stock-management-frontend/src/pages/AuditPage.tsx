import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Alert, AlertDescription } from '../components/ui/alert'
import { 
  Shield, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Calendar,
  User,
  Activity,
  Download
} from 'lucide-react'
import { toast } from 'sonner'

interface AuditLog {
  id: string
  action: string
  entity_type: string
  entity_id: string
  user_id: string
  details: any
  timestamp: string
  user?: any
}

interface ComplianceReport {
  period_days: number
  compliance_score: number
  checks: {
    segregation_of_duties: any
    approval_workflows: any
    audit_trail_completeness: any
    access_controls: any
  }
  recommendations: string[]
}

const AuditPage = () => {
  const { user } = useAuth()
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [complianceReport, setComplianceReport] = useState<ComplianceReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('30')
  const [selectedAction, setSelectedAction] = useState('all')
  const [selectedEntityType, setSelectedEntityType] = useState('all')

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'manager' || user?.role === 'auditor') {
      fetchAuditData()
    }
  }, [selectedPeriod, selectedAction, selectedEntityType, user])

  const fetchAuditData = async () => {
    try {
      const params = new URLSearchParams({
        days: selectedPeriod,
        ...(selectedAction !== 'all' && { action: selectedAction }),
        ...(selectedEntityType !== 'all' && { entity_type: selectedEntityType })
      })

      const [logsRes, complianceRes] = await Promise.all([
        api.get(`/audit/logs?${params}`),
        api.get(`/audit/compliance-report?days=${selectedPeriod}`)
      ])

      setAuditLogs(logsRes.data)
      setComplianceReport(complianceRes.data)
    } catch (error) {
      toast.error('Erreur lors du chargement des données d\'audit')
    } finally {
      setLoading(false)
    }
  }

  const getActionIcon = (action: string) => {
    if (action.includes('LOGIN')) return <User className="h-4 w-4" />
    if (action.includes('CREATED')) return <CheckCircle className="h-4 w-4 text-green-600" />
    if (action.includes('UPDATED')) return <Activity className="h-4 w-4 text-blue-600" />
    if (action.includes('DELETED')) return <XCircle className="h-4 w-4 text-red-600" />
    if (action.includes('APPROVED')) return <CheckCircle className="h-4 w-4 text-green-600" />
    if (action.includes('REJECTED')) return <XCircle className="h-4 w-4 text-red-600" />
    return <Activity className="h-4 w-4" />
  }

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      'LOGIN_SUCCESS': 'Connexion réussie',
      'LOGIN_FAILED': 'Échec de connexion',
      'LOGOUT': 'Déconnexion',
      'USER_CREATED': 'Utilisateur créé',
      'USER_UPDATED': 'Utilisateur modifié',
      'USER_DELETED': 'Utilisateur supprimé',
      'PRODUCT_CREATED': 'Produit créé',
      'PRODUCT_UPDATED': 'Produit modifié',
      'PRODUCT_DELETED': 'Produit supprimé',
      'MOVEMENT_CREATED': 'Mouvement créé',
      'MOVEMENT_APPROVED': 'Mouvement approuvé',
      'MOVEMENT_REJECTED': 'Mouvement rejeté'
    }
    return labels[action] || action
  }

  const getEntityTypeLabel = (entityType: string) => {
    const labels: Record<string, string> = {
      'user': 'Utilisateur',
      'product': 'Produit',
      'stock_movement': 'Mouvement de stock'
    }
    return labels[entityType] || entityType
  }

  const getComplianceColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCheckStatus = (status: string) => {
    switch (status) {
      case 'compliant':
        return <Badge className="bg-green-100 text-green-800">Conforme</Badge>
      case 'non_compliant':
        return <Badge className="bg-red-100 text-red-800">Non conforme</Badge>
      case 'attention_required':
        return <Badge className="bg-yellow-100 text-yellow-800">Attention requise</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (!user || !['admin', 'manager', 'auditor'].includes(user.role)) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Audit et Conformité</h1>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Exporter le Rapport
        </Button>
      </div>

      {/* Score de conformité */}
      {complianceReport && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Score de Conformité
            </CardTitle>
            <CardDescription>
              Évaluation des contrôles internes sur {complianceReport.period_days} jours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className={`text-4xl font-bold ${getComplianceColor(complianceReport.compliance_score)}`}>
                  {complianceReport.compliance_score.toFixed(1)}%
                </div>
                <p className="text-gray-600">Score global de conformité</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-gray-900">
                  {Object.values(complianceReport.checks).filter(check => check.status === 'compliant').length}/
                  {Object.keys(complianceReport.checks).length}
                </div>
                <p className="text-gray-600">Contrôles conformes</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Séparation des tâches</span>
                  {getCheckStatus(complianceReport.checks.segregation_of_duties.status)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Workflows d'approbation</span>
                  {getCheckStatus(complianceReport.checks.approval_workflows.status)}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Piste d'audit</span>
                  {getCheckStatus(complianceReport.checks.audit_trail_completeness.status)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Contrôles d'accès</span>
                  {getCheckStatus(complianceReport.checks.access_controls.status)}
                </div>
              </div>
            </div>

            {complianceReport.recommendations.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Recommandations:</h4>
                <ul className="space-y-1">
                  {complianceReport.recommendations.map((recommendation, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start">
                      <span className="mr-2">•</span>
                      {recommendation}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Filtres */}
      <div className="flex space-x-4">
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-48">
            <Calendar className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 derniers jours</SelectItem>
            <SelectItem value="30">30 derniers jours</SelectItem>
            <SelectItem value="90">90 derniers jours</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedAction} onValueChange={setSelectedAction}>
          <SelectTrigger className="w-48">
            <Activity className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Toutes les actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les actions</SelectItem>
            <SelectItem value="LOGIN_SUCCESS">Connexions</SelectItem>
            <SelectItem value="LOGIN_FAILED">Échecs de connexion</SelectItem>
            <SelectItem value="MOVEMENT_CREATED">Mouvements créés</SelectItem>
            <SelectItem value="MOVEMENT_APPROVED">Mouvements approuvés</SelectItem>
            <SelectItem value="PRODUCT_CREATED">Produits créés</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedEntityType} onValueChange={setSelectedEntityType}>
          <SelectTrigger className="w-48">
            <Eye className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Tous les types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="user">Utilisateurs</SelectItem>
            <SelectItem value="product">Produits</SelectItem>
            <SelectItem value="stock_movement">Mouvements</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Journal d'audit */}
      <Card>
        <CardHeader>
          <CardTitle>Journal d'Audit</CardTitle>
          <CardDescription>
            Historique complet des actions ({auditLogs.length} entrées)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  {getActionIcon(log.action)}
                  <div>
                    <h4 className="font-medium">{getActionLabel(log.action)}</h4>
                    <p className="text-sm text-gray-600">
                      {getEntityTypeLabel(log.entity_type)} - {log.user?.full_name || 'Utilisateur inconnu'}
                    </p>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <p className="text-xs text-gray-500">
                        Détails: {JSON.stringify(log.details, null, 2).slice(0, 100)}...
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {new Date(log.timestamp).toLocaleDateString('fr-FR')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(log.timestamp).toLocaleTimeString('fr-FR')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {auditLogs.length === 0 && (
            <div className="text-center py-8">
              <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune entrée d'audit</h3>
              <p className="text-gray-500">
                Aucune activité trouvée pour les critères sélectionnés.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AuditPage

import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  DollarSign,
  Download,
  Calendar
} from 'lucide-react'

interface StockLevel {
  product: any
  status: 'normal' | 'low_stock' | 'out_of_stock' | 'overstock'
  days_of_stock: number | null
}

interface MovementHistory {
  id: string
  product: any
  movement_type: string
  quantity: number
  created_at: string
  status: string
}

interface Valuation {
  total_value: number
  by_category: Record<string, { quantity: number; value: number }>
  by_location: Record<string, { quantity: number; value: number }>
}

const ReportsPage = () => {
  const [stockLevels, setStockLevels] = useState<StockLevel[]>([])
  const [movementHistory, setMovementHistory] = useState<MovementHistory[]>([])
  const [valuation, setValuation] = useState<Valuation | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('30')

  useEffect(() => {
    fetchReports()
  }, [selectedPeriod])

  const fetchReports = async () => {
    try {
      const [stockRes, movementRes, valuationRes] = await Promise.all([
        api.get('/reports/stock-levels'),
        api.get(`/reports/movement-history?days=${selectedPeriod}`),
        api.get('/reports/valuation')
      ])
      setStockLevels(stockRes.data)
      setMovementHistory(movementRes.data)
      setValuation(valuationRes.data)
    } catch (error) {
      console.error('Erreur lors du chargement des rapports:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'out_of_stock': return 'bg-red-100 text-red-800'
      case 'low_stock': return 'bg-yellow-100 text-yellow-800'
      case 'overstock': return 'bg-blue-100 text-blue-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'out_of_stock': return 'Rupture'
      case 'low_stock': return 'Stock faible'
      case 'overstock': return 'Surstock'
      default: return 'Normal'
    }
  }

  const getMovementTypeLabel = (type: string) => {
    switch (type) {
      case 'in': return 'Entrée'
      case 'out': return 'Sortie'
      case 'transfer': return 'Transfert'
      case 'adjustment': return 'Ajustement'
      default: return type
    }
  }

  const movementChartData = movementHistory.reduce((acc: any[], movement) => {
    const date = new Date(movement.created_at).toLocaleDateString('fr-FR')
    const existing = acc.find(item => item.date === date)
    
    if (existing) {
      existing[movement.movement_type] = (existing[movement.movement_type] || 0) + movement.quantity
    } else {
      acc.push({
        date,
        [movement.movement_type]: movement.quantity
      })
    }
    
    return acc
  }, []).slice(-14) // 14 derniers jours

  const stockStatusData = stockLevels.reduce((acc: any[], level) => {
    const existing = acc.find(item => item.status === level.status)
    if (existing) {
      existing.count += 1
    } else {
      acc.push({
        status: getStatusLabel(level.status),
        count: 1,
        color: level.status === 'out_of_stock' ? '#ef4444' : 
               level.status === 'low_stock' ? '#f59e0b' :
               level.status === 'overstock' ? '#3b82f6' : '#10b981'
      })
    }
    return acc
  }, [])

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
        <h1 className="text-3xl font-bold text-gray-900">Rapports et Analyses</h1>
        <div className="flex space-x-2">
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
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Métriques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valeur Totale</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {valuation?.total_value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </div>
            <p className="text-xs text-muted-foreground">
              Valeur de l'inventaire
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produits Actifs</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockLevels.length}</div>
            <p className="text-xs text-muted-foreground">
              Références en stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertes Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {stockLevels.filter(l => l.status === 'low_stock' || l.status === 'out_of_stock').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Produits à réapprovisionner
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mouvements</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{movementHistory.length}</div>
            <p className="text-xs text-muted-foreground">
              Sur {selectedPeriod} jours
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique des mouvements */}
        <Card>
          <CardHeader>
            <CardTitle>Évolution des Mouvements</CardTitle>
            <CardDescription>Mouvements de stock sur les 14 derniers jours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={movementChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="in" stroke="#10b981" name="Entrées" />
                <Line type="monotone" dataKey="out" stroke="#ef4444" name="Sorties" />
                <Line type="monotone" dataKey="transfer" stroke="#3b82f6" name="Transferts" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Répartition des statuts de stock */}
        <Card>
          <CardHeader>
            <CardTitle>Statuts de Stock</CardTitle>
            <CardDescription>Répartition des produits par statut</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stockStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, count, percent }) => `${status}: ${count} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {stockStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Niveaux de stock détaillés */}
      <Card>
        <CardHeader>
          <CardTitle>Niveaux de Stock Détaillés</CardTitle>
          <CardDescription>État actuel de tous les produits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stockLevels.map((level, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium">{level.product.name}</h4>
                  <p className="text-sm text-gray-600">{level.product.sku}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-medium">{level.product.quantity} unités</p>
                    {level.days_of_stock && (
                      <p className="text-sm text-gray-500">{level.days_of_stock} jours de stock</p>
                    )}
                  </div>
                  <Badge className={getStatusColor(level.status)}>
                    {getStatusLabel(level.status)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Historique des mouvements récents */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des Mouvements</CardTitle>
          <CardDescription>Derniers mouvements sur {selectedPeriod} jours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {movementHistory.slice(0, 10).map((movement) => (
              <div key={movement.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium">{movement.product.name}</h4>
                  <p className="text-sm text-gray-600">
                    {getMovementTypeLabel(movement.movement_type)} - {movement.quantity} unités
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {new Date(movement.created_at).toLocaleDateString('fr-FR')}
                  </p>
                  <Badge variant={movement.status === 'approved' ? 'default' : 'secondary'}>
                    {movement.status === 'approved' ? 'Approuvé' : 
                     movement.status === 'pending' ? 'En attente' : 'Rejeté'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ReportsPage

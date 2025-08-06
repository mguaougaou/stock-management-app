import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'
import { 
  ArrowUp, 
  ArrowDown, 
  RotateCcw, 
  Settings,
  Plus, 
  Check, 
  X,
  Clock,
  Filter
} from 'lucide-react'
import { toast } from 'sonner'

interface StockMovement {
  id: string
  product_id: string
  movement_type: 'in' | 'out' | 'transfer' | 'adjustment'
  quantity: number
  unit_price?: number
  location_from_id?: string
  location_to_id?: string
  reason?: string
  reference?: string
  status: 'pending' | 'approved' | 'rejected'
  created_by: string
  approved_by?: string
  created_at: string
  approved_at?: string
}

interface Product {
  id: string
  name: string
  sku: string
  quantity: number
}

interface Location {
  id: string
  name: string
}

const StockMovementsPage = () => {
  const { user } = useAuth()
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [pendingMovements, setPendingMovements] = useState<StockMovement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [formData, setFormData] = useState({
    product_id: '',
    movement_type: 'in' as 'in' | 'out' | 'transfer' | 'adjustment',
    quantity: 0,
    unit_price: 0,
    location_from_id: '',
    location_to_id: '',
    reason: '',
    reference: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [movementsRes, productsRes, locationsRes] = await Promise.all([
        api.get('/stock/movements'),
        api.get('/products/'),
        api.get('/products/locations')
      ])
      setMovements(movementsRes.data)
      setProducts(productsRes.data)
      setLocations(locationsRes.data)

      if (user?.role === 'admin' || user?.role === 'manager') {
        const pendingRes = await api.get('/stock/movements/pending')
        setPendingMovements(pendingRes.data)
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/stock/movements', formData)
      toast.success('Mouvement créé avec succès')
      fetchData()
      resetForm()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la création')
    }
  }

  const handleApproval = async (movementId: string, action: 'approve' | 'reject', comment?: string) => {
    try {
      await api.post(`/stock/movements/${movementId}/approve`, {
        movement_id: movementId,
        action,
        comment
      })
      toast.success(`Mouvement ${action === 'approve' ? 'approuvé' : 'rejeté'} avec succès`)
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de l\'approbation')
    }
  }

  const resetForm = () => {
    setFormData({
      product_id: '',
      movement_type: 'in',
      quantity: 0,
      unit_price: 0,
      location_from_id: '',
      location_to_id: '',
      reason: '',
      reference: ''
    })
    setIsCreateDialogOpen(false)
  }

  const getMovementTypeIcon = (type: string) => {
    switch (type) {
      case 'in': return <ArrowUp className="h-4 w-4 text-green-600" />
      case 'out': return <ArrowDown className="h-4 w-4 text-red-600" />
      case 'transfer': return <RotateCcw className="h-4 w-4 text-blue-600" />
      case 'adjustment': return <Settings className="h-4 w-4 text-yellow-600" />
      default: return null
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">En attente</Badge>
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600">Approuvé</Badge>
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600">Rejeté</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId)
    return product ? `${product.name} (${product.sku})` : 'Produit inconnu'
  }

  const getLocationName = (locationId: string) => {
    return locations.find(l => l.id === locationId)?.name || 'N/A'
  }

  const filteredMovements = movements.filter(movement => {
    const matchesStatus = statusFilter === 'all' || movement.status === statusFilter
    const matchesType = typeFilter === 'all' || movement.movement_type === typeFilter
    return matchesStatus && matchesType
  })

  const canApprove = user?.role === 'admin' || user?.role === 'manager'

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
        <h1 className="text-3xl font-bold text-gray-900">Mouvements de Stock</h1>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau Mouvement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Nouveau Mouvement de Stock</DialogTitle>
              <DialogDescription>
                Créez un nouveau mouvement d'inventaire
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="product">Produit</Label>
                  <Select value={formData.product_id} onValueChange={(value) => setFormData({...formData, product_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un produit" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} ({product.sku}) - Stock: {product.quantity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="movement_type">Type de mouvement</Label>
                  <Select value={formData.movement_type} onValueChange={(value: any) => setFormData({...formData, movement_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in">Entrée</SelectItem>
                      <SelectItem value="out">Sortie</SelectItem>
                      <SelectItem value="transfer">Transfert</SelectItem>
                      <SelectItem value="adjustment">Ajustement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantité</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit_price">Prix unitaire (€)</Label>
                  <Input
                    id="unit_price"
                    type="number"
                    step="0.01"
                    value={formData.unit_price}
                    onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              {(formData.movement_type === 'transfer') && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location_from">Emplacement source</Label>
                    <Select value={formData.location_from_id} onValueChange={(value) => setFormData({...formData, location_from_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner l'emplacement source" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location_to">Emplacement destination</Label>
                    <Select value={formData.location_to_id} onValueChange={(value) => setFormData({...formData, location_to_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner l'emplacement destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reference">Référence</Label>
                  <Input
                    id="reference"
                    value={formData.reference}
                    onChange={(e) => setFormData({...formData, reference: e.target.value})}
                    placeholder="Numéro de commande, facture..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Motif</Label>
                  <Textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    placeholder="Raison du mouvement..."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit">
                  Créer le Mouvement
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {canApprove && pendingMovements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-yellow-500" />
              Mouvements en Attente d'Approbation ({pendingMovements.length})
            </CardTitle>
            <CardDescription>
              Mouvements nécessitant votre approbation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingMovements.map((movement) => (
                <div key={movement.id} className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
                  <div className="flex items-center space-x-4">
                    {getMovementTypeIcon(movement.movement_type)}
                    <div>
                      <p className="font-medium">{getProductName(movement.product_id)}</p>
                      <p className="text-sm text-gray-600">
                        {getMovementTypeLabel(movement.movement_type)} - {movement.quantity} unités
                      </p>
                      {movement.reason && (
                        <p className="text-sm text-gray-500">Motif: {movement.reason}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleApproval(movement.id, 'approve')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleApproval(movement.id, 'reject')}
                      className="border-red-600 text-red-600 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex space-x-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="approved">Approuvé</SelectItem>
            <SelectItem value="rejected">Rejeté</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Tous les types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="in">Entrée</SelectItem>
            <SelectItem value="out">Sortie</SelectItem>
            <SelectItem value="transfer">Transfert</SelectItem>
            <SelectItem value="adjustment">Ajustement</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredMovements.map((movement) => (
          <Card key={movement.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {getMovementTypeIcon(movement.movement_type)}
                  <div>
                    <h3 className="font-medium">{getProductName(movement.product_id)}</h3>
                    <p className="text-sm text-gray-600">
                      {getMovementTypeLabel(movement.movement_type)} - {movement.quantity} unités
                    </p>
                    {movement.unit_price && (
                      <p className="text-sm text-gray-600">
                        Prix unitaire: {movement.unit_price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                      </p>
                    )}
                    {movement.movement_type === 'transfer' && (
                      <p className="text-sm text-gray-600">
                        De: {getLocationName(movement.location_from_id || '')} → Vers: {getLocationName(movement.location_to_id || '')}
                      </p>
                    )}
                    {movement.reason && (
                      <p className="text-sm text-gray-500">Motif: {movement.reason}</p>
                    )}
                    {movement.reference && (
                      <p className="text-sm text-gray-500">Référence: {movement.reference}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {getStatusBadge(movement.status)}
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(movement.created_at).toLocaleDateString('fr-FR')}
                  </p>
                  {movement.approved_at && (
                    <p className="text-xs text-gray-400">
                      Approuvé le {new Date(movement.approved_at).toLocaleDateString('fr-FR')}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMovements.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <RotateCcw className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun mouvement trouvé</h3>
            <p className="text-gray-500">
              {statusFilter || typeFilter ? 'Aucun mouvement ne correspond à vos critères de filtrage.' : 'Aucun mouvement de stock enregistré.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default StockMovementsPage

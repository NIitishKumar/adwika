import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Plus, Loader2 } from 'lucide-react';
import {
  addressService,
  AddressCard,
  AddressForm,
  UserAddress,
  CreateAddressDto,
  UpdateAddressDto,
} from '@/features/address';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { showToast } from '@/config/toast.config';

export const ProfileAddressesSection: React.FC = () => {
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);

  const loadAddresses = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await addressService.getAddresses();
      setAddresses(list);
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Unable to Load Addresses',
        message: err?.message || 'Could not retrieve your saved addresses.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleCreate = async (dto: CreateAddressDto | UpdateAddressDto) => {
    await addressService.createAddress(dto as CreateAddressDto);
    showToast({
      type: 'success',
      title: 'Address Added',
      message: 'Delivery address has been saved.',
    });
    setIsAdding(false);
    await loadAddresses();
  };

  const handleUpdate = async (dto: CreateAddressDto | UpdateAddressDto) => {
    if (!editingAddress) return;
    const addrId = editingAddress.id || editingAddress.uniqueId || '';
    await addressService.updateAddress(addrId, dto as UpdateAddressDto);
    showToast({
      type: 'success',
      title: 'Address Updated',
      message: 'Delivery address has been updated.',
    });
    setEditingAddress(null);
    await loadAddresses();
  };

  const handleDelete = async (addr: UserAddress) => {
    const addrId = addr.id || addr.uniqueId || '';
    try {
      await addressService.deleteAddress(addrId);
      setAddresses((prev) => prev.filter((a) => (a.id || a.uniqueId) !== addrId));
      showToast({
        type: 'success',
        title: 'Address Removed',
        message: 'The delivery address has been deleted.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Could not delete address.',
      });
    }
  };

  const handleSetDefault = async (addr: UserAddress) => {
    const addrId = addr.id || addr.uniqueId || '';
    try {
      await addressService.setDefaultAddress(addrId);
      await loadAddresses();
      showToast({
        type: 'success',
        title: 'Default Address Updated',
        message: 'Primary delivery destination updated.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Could not set default address.',
      });
    }
  };

  return (
    <div
      className={cn(
        'border p-6 sm:p-8 space-y-6 transition-colors',
        isLight
          ? 'border-[#e8e4de] bg-white text-neutral-900'
          : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
      )}
    >
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4',
          isLight ? 'border-[#e8e4de]' : 'border-neutral-800/70'
        )}
      >
        <div>
          <h2 className={cn('font-serif text-lg sm:text-xl uppercase tracking-wider', isLight ? 'text-neutral-900' : 'text-neutral-100')}>
            Saved Addresses
          </h2>
          <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            Manage delivery sanctuaries for expedited checkout.
          </p>
        </div>

        {!isAdding && !editingAddress && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus size={14} />
            <span>Add Address</span>
          </Button>
        )}
      </div>

      {isAdding && (
        <AddressForm
          onSubmit={handleCreate}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {editingAddress && (
        <AddressForm
          initialData={editingAddress}
          onSubmit={handleUpdate}
          onCancel={() => setEditingAddress(null)}
        />
      )}

      {isLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Loader2 size={16} className="animate-spin text-adwika-sand" />
          <span>Loading saved addresses...</span>
        </div>
      ) : addresses.length === 0 ? (
        <div
          className={cn(
            'py-12 text-center space-y-2 border border-dashed',
            isLight ? 'border-[#d6c4b2]' : 'border-neutral-800'
          )}
        >
          <MapPin size={20} className="mx-auto text-neutral-500" />
          <p className={cn('text-xs', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            No delivery addresses saved yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id || addr.uniqueId}
              address={addr}
              onEdit={() => setEditingAddress(addr)}
              onDelete={() => handleDelete(addr)}
              onSetDefault={() => handleSetDefault(addr)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

import { useState } from 'react';
import Icons from './Icons';
import './Header.css';

export default function Header({ address, onAddressClick, searchQuery, onSearchChange, onCartClick, cartCount }) {
  return (
    <header className="sticky-header">
      <div className="header-top">
        <div className="brand-delivery">
          <div className="brand-title">
            <span className="brand-name">Quick<span className="brand-highlight">Kart</span></span>
          </div>
          <div className="delivery-time-badge">
            <Icons.Clock size={14} className="badge-icon" />
            <span>Delivery in <b>10 minutes</b></span>
          </div>
        </div>

        <button className="address-selector-btn" onClick={onAddressClick} aria-label="Change Delivery Address">
          <div className="address-icon-wrap">
            {address?.type === 'Work' || address?.type === 'Office' ? (
              <Icons.Briefcase size={16} />
            ) : address?.type === 'Custom' ? (
              <Icons.MapPin size={16} />
            ) : (
              <Icons.Home size={16} />
            )}
          </div>
          <div className="address-text-block">
            <span className="address-type-label">{address?.label || 'Home'}</span>
            <span className="address-line-preview">{address?.address || 'Select address'}</span>
          </div>
          <Icons.Edit size={14} className="address-edit-icon" />
        </button>
      </div>

      <div className="header-search">
        <div className="search-bar">
          <Icons.Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search 'milk', 'bananas', 'chips'..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => onSearchChange('')} aria-label="Clear Search">
              <Icons.Close size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

import React, { useState, useRef } from 'react'
import './Calacul.css'

export default function Calacul() {
  const LENGTH = 8 // Longueur fixe de 8
  const [selectedValue, setSelectedValue] = useState('')
  const [currentIndex, setCurrentIndex] = useState(7 * Math.pow(10, LENGTH - 1)) // Commence à 70000000
  const [generatedCount, setGeneratedCount] = useState(0)
  const selectRef = useRef(null)

  const start = 7 * Math.pow(10, LENGTH - 1) // 70000000
  const end = (7 + 1) * Math.pow(10, LENGTH - 1) - 1 // 79999999
  const totalArrangements = Math.pow(10, LENGTH - 1) // 10^7 = 10,000,000
  const BATCH_SIZE = 100 // Générer par lots de 100

  const generateNextBatch = () => {
    if (selectRef.current && currentIndex <= end) {
      const select = selectRef.current
      const fragment = document.createDocumentFragment()
      let count = 0
      let newIndex = currentIndex

      // Générer 100 arrangements
      while (newIndex <= end && count < BATCH_SIZE) {
        const option = document.createElement('option')
        option.value = newIndex.toString().padStart(LENGTH, '0')
        fragment.appendChild(option)
        newIndex++
        count++
      }

      select.appendChild(fragment)
      setCurrentIndex(newIndex)
      setGeneratedCount(prev => prev + count)
    }
  }

  const canGenerateMore = currentIndex <= end

  return (
    <div className="calacul-page">
      <div className="page-header">
        <div className="header-content">
          <div>
            <h1>Arrangements avec Répétition</h1>
            <p>Arrangements de longueur 8 avec répétition (ordre compte) - Chiffres de 0 à 9</p>
            <p className="info-text">Affichage uniquement: ceux commençant par 7</p>
          </div>
          <button
            onClick={generateNextBatch}
            disabled={!canGenerateMore}
            className="generate-button"
          >
            Générer les 100 suivants
          </button>
        </div>
      </div>

      <div className="controls-section">
        <div className="stats-info">
          <p>Longueur fixe: <strong>{LENGTH}</strong> chiffres</p>
          <p>Chiffres utilisés: <strong>0 à 9</strong></p>
          <p>Total disponible: <strong>{totalArrangements.toLocaleString('fr-FR')}</strong></p>
          <p>Générés: <strong>{generatedCount.toLocaleString('fr-FR')}</strong></p>
          <p>Restants: <strong>{(totalArrangements - generatedCount).toLocaleString('fr-FR')}</strong></p>
          {!canGenerateMore && <p className="complete-text">✓ Tous les arrangements ont été générés</p>}
        </div>
      </div>

      <div className="combinations-container">
        <div className="combination-section">
          <h2 className="section-title">Liste déroulante des arrangements</h2>
          <div className="select-wrapper">
            <select
              ref={selectRef}
              value={selectedValue}
              onChange={(e) => setSelectedValue(e.target.value)}
              className="arrangements-select"
              size={15}
            >
              <option value="">-- Sélectionnez un arrangement --</option>
            </select>
          </div>
          {selectedValue && (
            <div className="selected-info">
              <p>Valeur sélectionnée: <strong>{selectedValue}</strong></p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
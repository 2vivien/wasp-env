'use client'

import { useEffect, useState } from 'react'
import { Button, Heading, Text, TextInput } from '@primer/react'
import { storeKey } from '@/src/crypto/key-store'
import { createPendingVaultKey, recoveryGroups, type PendingVaultKey } from '@/src/crypto/vault-key'
import { wipeBytes } from '@/src/crypto/encoding'
import { estimatePassphraseStrength, generatePassphrase } from '@/src/crypto/passphrase'
import type { VaultRecord } from './vault-workspace'

export function VaultSetupForm({ onCreated }: { onCreated: (vault: VaultRecord) => void }) {
  const [passphrase, setPassphrase] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [pending, setPending] = useState<PendingVaultKey | null>(null)
  const [answers, setAnswers] = useState(['', '', ''])
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generated, setGenerated] = useState('')
  const [copiedGroup, setCopiedGroup] = useState<number | null>(null)

  useEffect(
    () => () => {
      if (pending) wipeBytes(pending.rootKey)
    },
    [pending],
  )

  const strength = estimatePassphraseStrength(passphrase)

  function handleGenerate() {
    const value = generatePassphrase()
    setPassphrase(value)
    setConfirmation(value)
    setGenerated(value)
    setError(null)
  }

  async function handlePrepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (
      passphrase.normalize('NFKC').length < 12 ||
      passphrase.length > 256 ||
      passphrase !== confirmation
    ) {
      setError('Choisissez une phrase de 12 à 256 caractères et vérifiez qu’elle correspond.')
      return
    }
    if (strength.score < 3) {
      setError(
        'Cette phrase est trop faible. Utilisez la génération locale ou une phrase plus longue.',
      )
      return
    }

    setIsWorking(true)
    try {
      setPending(await createPendingVaultKey(passphrase))
      setPassphrase('')
      setConfirmation('')
      setGenerated('')
      setAnswers(['', '', ''])
      setCopiedGroup(null)
    } catch {
      setError(
        'Impossible de préparer le coffre dans ce navigateur. Vérifiez sa compatibilité puis réessayez.',
      )
    } finally {
      setIsWorking(false)
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pending) return
    setError(null)
    const groups = recoveryGroups(pending.recoveryKey)
    const isConfirmed = pending.confirmationGroups.every(
      (groupIndex, answerIndex) => answers[answerIndex] === groups[groupIndex],
    )
    if (!isConfirmed) {
      setError('Les groupes saisis ne correspondent pas à la clé affichée.')
      return
    }

    setIsWorking(true)
    try {
      const response = await fetch('/api/vaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: pending.vaultId,
          keySalt: pending.keySalt,
          wrappedKey: pending.wrappedKey,
          kdfParameters: pending.kdfParameters,
        }),
      })
      if (!response.ok) throw new Error('Vault setup failed.')

      storeKey(pending.vaultId, pending.rootKey)
      onCreated({
        id: pending.vaultId,
        keySalt: pending.keySalt,
        wrappedKey: pending.wrappedKey,
        kdfParameters: pending.kdfParameters,
      })
      setPending(null)
    } catch {
      setError('Impossible d’enregistrer le coffre. Vos clés restent dans cet onglet : réessayez.')
    } finally {
      setIsWorking(false)
    }
  }

  function handleRestart() {
    if (pending) wipeBytes(pending.rootKey)
    setPending(null)
    setAnswers(['', '', ''])
    setCopiedGroup(null)
    setError(null)
  }

  function copyGroup(group: string, index: number) {
    void navigator.clipboard.writeText(group).then(
      () => setCopiedGroup(index + 1),
      () => setError('Copie impossible. Sélectionnez le groupe manuellement.'),
    )
  }

  function copyRecoveryKey() {
    if (!pending) return
    void navigator.clipboard.writeText(recoveryGroups(pending.recoveryKey).join(' '))
  }

  function downloadRecoveryKey() {
    if (!pending) return
    const file = new Blob(
      [
        `Clé de récupération Wasp\n\n${recoveryGroups(pending.recoveryKey).join(' ')}\n\nConservez cette clé hors ligne. Elle ne peut pas être récupérée.`,
      ],
      { type: 'text/plain;charset=utf-8' },
    )
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'wasp-cle-de-recuperation.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  if (pending) {
    const groups = recoveryGroups(pending.recoveryKey)
    return (
      <section className="wasp-vault-card" aria-labelledby="recovery-title">
        <Text className="wasp-eyebrow">ÉTAPE 2 · RÉCUPÉRATION</Text>
        <Heading as="h2" id="recovery-title">
          Gardez votre clé de récupération
        </Heading>
        <Text>
          Elle ne sera plus affichée après cette étape. Sans phrase secrète ni cette clé, le coffre
          est irrécupérable.
        </Text>
        <code className="wasp-recovery-key" aria-label="Clé de récupération numérotée">
          {groups.map((group, index) => (
            <button
              type="button"
              key={`${group}-${index}`}
              className="wasp-recovery-group"
              onClick={() => copyGroup(group, index)}
              aria-label={`Copier le groupe ${index + 1}`}
              title="Cliquer pour copier ce groupe"
            >
              {index + 1} : {group}
            </button>
          ))}
        </code>
        {copiedGroup !== null && (
          <Text size="small" role="status" aria-live="polite">
            Groupe {copiedGroup} copié. Collez-le dans le champ correspondant.
          </Text>
        )}
        <div className="wasp-inline-action">
          <Button variant="default" onClick={copyRecoveryKey}>
            Copier
          </Button>
          <Button variant="default" onClick={downloadRecoveryKey}>
            Télécharger .txt
          </Button>
          <Button variant="default" onClick={() => window.print()}>
            Imprimer
          </Button>
          <Button variant="invisible" onClick={handleRestart}>
            Recommencer
          </Button>
        </div>
        <form className="wasp-vault-form" onSubmit={handleSave}>
          <Text id="group-confirmation-help">
            Cliquez sur un groupe ci-dessus : il est copié automatiquement. Collez-le ensuite dans
            le champ qui porte le même numéro. Exemple : « Groupe 1 » se remplit avec le contenu de
            la ligne « 1 : … ». Chaque groupe fait 4 caractères, sauf le dernier qui peut en faire
            3. Cette vérification reste sur votre appareil.
          </Text>
          {pending.confirmationGroups.map((groupIndex, answerIndex) => (
            <label className="wasp-field" key={groupIndex}>
              <span>Groupe {groupIndex + 1} (4 caractères)</span>
              <TextInput
                value={answers[answerIndex] ?? ''}
                maxLength={4}
                placeholder="ex. AB12"
                aria-describedby="group-confirmation-help"
                onChange={(event) =>
                  setAnswers((current) =>
                    current.map((value, index) =>
                      index === answerIndex ? event.target.value : value,
                    ),
                  )
                }
                autoComplete="off"
                required
              />
            </label>
          ))}
          {error && (
            <Text role="alert" className="wasp-auth-error">
              {error}
            </Text>
          )}
          <Button type="submit" variant="primary" disabled={isWorking}>
            {isWorking ? 'Enregistrement…' : 'Confirmer et ouvrir le coffre'}
          </Button>
        </form>
      </section>
    )
  }

  return (
    <section className="wasp-vault-card" aria-labelledby="create-vault-title">
      <Text className="wasp-eyebrow">CONFIGURATION INITIALE</Text>
      <Heading as="h2" id="create-vault-title">
        Créez votre phrase secrète
      </Heading>
      <Text>
        Elle chiffre la clé du coffre dans votre navigateur. Elle n’est jamais envoyée à Wasp et ne
        peut pas être réinitialisée par Google.
      </Text>
      <form className="wasp-vault-form" onSubmit={handlePrepare}>
        <label className="wasp-field">
          <span>Phrase secrète</span>
          <TextInput
            type="password"
            value={passphrase}
            onChange={(event) => setPassphrase(event.target.value)}
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={256}
          />
        </label>
        <label className="wasp-field">
          <span>Confirmer la phrase secrète</span>
          <TextInput
            type="password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={256}
          />
        </label>
        <div className="wasp-inline-action">
          <Button variant="default" onClick={handleGenerate}>
            Générer une phrase forte
          </Button>
        </div>
        {generated && (
          <div className="wasp-security-note">
            <span>Phrase générée dans ce navigateur : </span>
            <code>{generated}</code>
            <Button
              variant="invisible"
              onClick={() => void navigator.clipboard.writeText(generated)}
            >
              Copier
            </Button>
          </div>
        )}
        <Text size="small" role="status">
          Force estimée : {strength.label}
        </Text>
        <div className="wasp-security-note">
          Votre phrase ne quitte jamais cet appareil. Utilisez une phrase longue et unique.
        </div>
        {error && (
          <Text role="alert" className="wasp-auth-error">
            {error}
          </Text>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={
            isWorking || passphrase.length < 12 || passphrase !== confirmation || strength.score < 3
          }
        >
          {isWorking ? 'Dérivation de la clé…' : 'Créer le coffre'}
        </Button>
      </form>
    </section>
  )
}

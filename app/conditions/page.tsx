import Link from 'next/link'
import { Heading, Text } from '@primer/react'

export default function ConditionsPage() {
  return (
    <main className="wasp-state-wrap">
      <section className="wasp-state-card" aria-labelledby="conditions-title">
        <Heading as="h1" id="conditions-title">
          Conditions d’utilisation
        </Heading>
        <Text>
          Wasp est en développement et n’a pas fait l’objet d’un audit de sécurité externe. Ne
          l’utilisez pas pour stocker des secrets de production.
        </Text>
        <Text>
          Votre phrase secrète et vos clés restent dans votre navigateur. Le serveur ne reçoit que
          des blobs chiffrés ; il ne peut pas lire vos valeurs.
        </Text>
        <Text>
          Le projet est fourni sous licence MIT, sans garantie. La divulgation de vulnérabilités est
          décrite dans la page Sécurité.
        </Text>
        <Link href="/login">Retour à la connexion</Link>
      </section>
    </main>
  )
}

import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');


  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  const total = depenses.reduce((somme, d) => somme + d.montant, 0);
  const totalValide = depenses.filter(d => d.validee).reduce((somme, d) => somme + d.montant, 0);
  const totalAttente = depenses.filter(d => !d.validee).reduce((somme, d) => somme + d.montant, 0);
  const budgetRestant = 200 - total;

  
  function ajouterDepense() {
    const texte = montant.replace(',', '.');
    const nombre = Number(texte);

    if (libelle.trim() === '') {
      setErreur('Le libellé est vide.');
      return;
    }
    if (isNaN(nombre) || nombre <= 0) {
      setErreur('Le montant doit être un nombre positif.');
      return;
    }
    if (texte.includes('.') && texte.split('.')[1].length > 2) {
      setErreur('Maximum 2 chiffres après la virgule.');
      return;
    }

    if (idEnEdition !== null) {
      setDepenses(
        depenses.map(d =>
          d.id === idEnEdition
            ? { ...d, libelle: libelle.trim(), montant: nombre, categorie: categorie }
            : d
        )
      );
    } 
    else {
      const nouvelId = Math.max(0, ...depenses.map(d => d.id)) + 1;
      setDepenses([
        ...depenses,
        { id: nouvelId, libelle: libelle.trim(), montant: nombre, categorie: categorie, validee: false },
      ]);
    }
    annulerEdition();
  }

  function changerStatut(id: number) {
    setDepenses(depenses.map(d => (d.id === id ? { ...d, validee: !d.validee } : d)));
  }

  function supprimer(id: number) {
    setDepenses(depenses.filter(d => d.id !== id));
    if (id === idEnEdition) {
      annulerEdition();
    }
  }

  function editer(d: Depense) {
    setIdEnEdition(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  }

  function annulerEdition() {
    setIdEnEdition(null);
    setLibelle('');
    setMontant('');
    setErreur('');
  }

  const depensesAffichees = filtre === 'Toutes' ? depenses : depenses.filter(d => !d.validee);

  
  return (
    <View style={styles.container}>
      <FlatList
        data={depensesAffichees}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>

            <View style={styles.stats}>
              <Text>{depenses.length} dépenses | Total : {total} MAD</Text>
              <Text>Validé : {totalValide} MAD | En attente : {totalAttente} MAD</Text>
              {budgetRestant >= 0 ? (
                <Text>Budget restant : {budgetRestant} MAD</Text>
              ) : (
                <Text>Budget dépassé de {-budgetRestant} MAD</Text>
              )}
            </View>

            <TextInput style={styles.input} placeholder="Libellé" value={libelle} onChangeText={setLibelle} />
            <TextInput style={styles.input} placeholder="Montant" keyboardType="decimal-pad" value={montant} onChangeText={setMontant} />

            <View style={styles.ligneCentre}>
              <Pressable style={[styles.bouton, categorie === 'Cours' && styles.actif]} onPress={() => setCategorie('Cours')}>
                <Text>Cours</Text>
              </Pressable>
              <Pressable style={[styles.bouton, categorie === 'Transport' && styles.actif]} onPress={() => setCategorie('Transport')}>
                <Text>Transport</Text>
              </Pressable>
              <Pressable style={[styles.bouton, categorie === 'Vie' && styles.actif]} onPress={() => setCategorie('Vie')}>
                <Text>Vie</Text>
              </Pressable>
            </View>

            {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

            <Pressable style={styles.principal} onPress={ajouterDepense}>
              <Text style={styles.texteBlanc}>{idEnEdition !== null ? 'Enregistrer' : 'Ajouter'}</Text>
            </Pressable>
            {idEnEdition !== null && (
              <Pressable style={styles.annuler} onPress={annulerEdition}>
                <Text>Annuler</Text>
              </Pressable>
            )}

            <View style={styles.ligneCentre}>
              <Pressable style={[styles.bouton, filtre === 'Toutes' && styles.actif]} onPress={() => setFiltre('Toutes')}>
                <Text>Toutes</Text>
              </Pressable>
              <Pressable style={[styles.bouton, filtre === 'En attente' && styles.actif]} onPress={() => 
                setFiltre('En attente')}>
                <Text>En attente</Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={<Text style={styles.vide}>Aucune dépense à afficher.</Text>}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.gras}>{item.libelle} : {item.montant} MAD</Text>
            <Text>{item.categorie} | {item.validee ? 'Validée' : 'En attente'}</Text>
            <View style={styles.ligneCentre}>
              <Pressable style={styles.lien} onPress={() => changerStatut(item.id)}>
                <Text style={styles.texteLien}>Valider</Text>
              </Pressable>
              <Pressable style={styles.lien} onPress={() => editer(item)}>
                <Text style={styles.texteLien}>Modifier</Text>
              </Pressable>
              <Pressable style={styles.lien} onPress={() => supprimer(item.id)}>
                <Text style={styles.texteLien}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  contenu: { padding: 16, paddingTop: 40 },
  titre: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: 'white', backgroundColor: '#1e3a9f', padding: 12, borderRadius: 12, overflow: 'hidden', marginBottom: 8 },
  stats: { backgroundColor: '#dbeafe', padding: 10, borderRadius: 12, marginBottom: 8, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#aab', borderRadius: 12, padding: 10, marginBottom: 8 },
  ligneCentre: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginBottom: 8 },
  bouton: { borderWidth: 1, borderColor: '#aab', borderRadius: 8, padding: 8, marginHorizontal: 4 },
  actif: { backgroundColor: '#bcd4ff' },
  principal: { backgroundColor: '#1e40af', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 8 },
  annuler: { borderWidth: 1, borderColor: '#aab', borderRadius: 12, padding: 10, alignItems: 'center', marginBottom: 8 },
  texteBlanc: { color: 'white', fontWeight: 'bold' },
  lien: { padding: 6, marginHorizontal: 6 },
  texteLien: { color: '#1e40af' },
  erreur: { color: 'red', textAlign: 'center', marginBottom: 8 },
  vide: { textAlign: 'center', marginTop: 12 },
  carte: { backgroundColor: '#eef4ff', borderWidth: 1, borderColor: '#ccd', borderRadius: 12, padding: 10, marginBottom: 8, alignItems: 'center' },
  gras: { fontWeight: 'bold' },
});
"""Traduz os nomes do BodyParts3D (inglês) para português do Brasil.
Saída: pt_names.json  {nome_original: nome_pt}
Tradução automática revisada por regras; precisa de revisão por professor de anatomia antes do lançamento.
"""
import json, re, sys, collections

ATLAS = sys.argv[1]
OUT = sys.argv[2]

ORD = {'first':'primeiro','second':'segundo','third':'terceiro','fourth':'quarto','fifth':'quinto','sixth':'sexto','seventh':'sétimo',
       'eighth':'oitavo','ninth':'nono','tenth':'décimo','eleventh':'décimo primeiro','twelfth':'décimo segundo'}
ORDF = {k:(v[:-1]+'a' if v.endswith('o') else v) for k,v in ORD.items()}
ORDF['eleventh']='décima primeira'; ORDF['twelfth']='décima segunda'
FING = {'thumb':'do polegar','index finger':'do dedo indicador','middle finger':'do dedo médio','ring finger':'do dedo anular','little finger':'do dedo mínimo',
        'big toe':'do hálux','second toe':'do segundo dedo do pé','third toe':'do terceiro dedo do pé','fourth toe':'do quarto dedo do pé','little toe':'do quinto dedo do pé'}
REGION = {'cervical':'cervical','thoracic':'torácica','lumbar':'lombar'}

# ---------- dicionário explícito (sistemas não vasculares e alguns vasos) ----------
D = {
# esqueleto
'Atlas':'Atlas (C1)','Axis':'Áxis (C2)','Body of sternum':'Corpo do esterno','Cricoid cartilage':'Cartilagem cricóidea','Ethmoid':'Osso etmoide',
'Frontal bone':'Osso frontal','Gingiva of lower jaw':'Gengiva da mandíbula','Gingiva of upper jaw':'Gengiva da maxila','Hyoid bone':'Osso hioide',
'Intervertebral disk':'Disco intervertebral','Mandible':'Mandíbula','Manubrium':'Manúbrio do esterno','Navicular bone of foot':'Osso navicular',
'Occipital bone':'Osso occipital','Sacrum':'Sacro','Sesamoid bone of foot':'Osso sesamoide do pé','Sphenoid bone':'Osso esfenoide',
'Thyroid cartilage':'Cartilagem tireóidea','Vomer':'Vômer','Xiphoid process':'Processo xifoide','arytenoid cartilage':'Cartilagem aritenóidea',
'calcaneus':'Calcâneo','capitate':'Capitato','clavicle':'Clavícula','corniculate cartilage':'Cartilagem corniculada','cuboid bone':'Osso cuboide',
'cuneiform cartilage':'Cartilagem cuneiforme','femur':'Fêmur','fibula':'Fíbula','hamate':'Hamato','hip bone':'Osso do quadril','humerus':'Úmero',
'intermediate cuneiform bone':'Cuneiforme intermédio','lateral cuneiform bone':'Cuneiforme lateral','medial cuneiform bone':'Cuneiforme medial',
'lunate':'Semilunar','major alar cartilage':'Cartilagem alar maior','maxilla':'Maxila','nasal bone':'Osso nasal','palatine bone':'Osso palatino',
'parietal bone':'Osso parietal','patella':'Patela','pisiform':'Pisiforme','radius':'Rádio','scaphoid':'Escafoide','scapula':'Escápula',
'talus':'Tálus','temporal bone':'Osso temporal','tibia':'Tíbia','trapezium':'Trapézio (osso)','trapezoid':'Trapezoide','triquetral':'Piramidal',
'ulna':'Ulna','zygomatic bone':'Osso zigomático','lacrimal bone':'Osso lacrimal',
# músculos
'Abdominal part of pectoralis major':'Parte abdominal do músculo peitoral maior','Clavicular part of pectoralis major':'Parte clavicular do músculo peitoral maior',
'Sternocostal part of pectoralis major':'Parte esternocostal do músculo peitoral maior',
'Abductor digiti minimi of foot':'Músculo abdutor do dedo mínimo do pé','Abductor digiti minimi of hand':'Músculo abdutor do dedo mínimo da mão',
'Acromial part of deltoid':'Parte acromial do músculo deltoide','Clavicular part of deltoid':'Parte clavicular do músculo deltoide','Spinal part of deltoid':'Parte espinal do músculo deltoide',
'Anterior papillary muscle of ventricle':'Músculo papilar anterior do ventrículo','Posterior papillary muscle of ventricle':'Músculo papilar posterior do ventrículo',
'Septal papillary muscle of ventricle':'Músculo papilar septal do ventrículo','Lateral papillary muscle of ventricle':'Músculo papilar lateral do ventrículo',
'Anterolateral head of lateral papillary muscle of ventricle':'Cabeça anterolateral do músculo papilar lateral do ventrículo',
'Ascending part of trapezius':'Parte ascendente do músculo trapézio','Descending part of trapezius':'Parte descendente do músculo trapézio','Transverse part of trapezius':'Parte transversa do músculo trapézio',
'Diaphragm':'Diafragma','External anal sphincter':'Músculo esfíncter externo do ânus','External intercostal muscle':'Músculo intercostal externo',
'Internal intercostal muscle':'Músculo intercostal interno','Innermost intercostal muscle':'Músculo intercostal íntimo',
'First lumbrical of foot':'Primeiro músculo lumbrical do pé','Second lumbrical of foot':'Segundo músculo lumbrical do pé','Third lumbrical of foot':'Terceiro músculo lumbrical do pé','Fourth lumbrical of foot':'Quarto músculo lumbrical do pé',
'First plantar interosseous of foot':'Primeiro músculo interósseo plantar','Second plantar interosseous of foot':'Segundo músculo interósseo plantar','Third plantar interosseous of foot':'Terceiro músculo interósseo plantar',
'Flexor digiti minimi brevis of foot':'Músculo flexor curto do dedo mínimo do pé','Flexor digiti minimi brevis of hand':'Músculo flexor curto do dedo mínimo da mão',
'Humeral head of flexor carpi ulnaris':'Cabeça umeral do músculo flexor ulnar do carpo','Ulnar head of flexor carpi ulnaris':'Cabeça ulnar do músculo flexor ulnar do carpo',
'Humeral head of pronator teres':'Cabeça umeral do músculo pronador redondo','Ulnar head of pronator teres':'Cabeça ulnar do músculo pronador redondo',
'Inferior oblique part of longus colli':'Parte oblíqua inferior do músculo longo do pescoço','Superior oblique part of longus colli':'Parte oblíqua superior do músculo longo do pescoço',
'Vertical intermediate part of longus colli':'Parte vertical do músculo longo do pescoço',
'Lateral head of flexor hallucis brevis':'Cabeça lateral do músculo flexor curto do hálux','Medial head of flexor hallucis brevis':'Cabeça medial do músculo flexor curto do hálux',
'Lateral head of gastrocnemius':'Cabeça lateral do músculo gastrocnêmio','Medial head of gastrocnemius':'Cabeça medial do músculo gastrocnêmio',
'Lateral head of triceps brachii':'Cabeça lateral do músculo tríceps braquial','Long head of triceps brachii':'Cabeça longa do músculo tríceps braquial','Medial head of triceps brachii':'Cabeça medial do músculo tríceps braquial',
'Lateral lumbar intertransversarius':'Músculo intertransversário lateral do lombo','lateral lumbar intertransversarius':'Músculo intertransversário lateral do lombo',
'Medial lumbar intertransversarius':'Músculo intertransversário medial do lombo','medial lumbar intertransversarius':'Músculo intertransversário medial do lombo',
'Long head of biceps brachii':'Cabeça longa do músculo bíceps braquial','Short head of biceps brachii':'Cabeça curta do músculo bíceps braquial',
'Long head of biceps femoris':'Cabeça longa do músculo bíceps femoral','Short head of biceps femoris':'Cabeça curta do músculo bíceps femoral',
'Oblique head of adductor hallucis':'Cabeça oblíqua do músculo adutor do hálux','Transverse head of adductor hallucis':'Cabeça transversa do músculo adutor do hálux',
'Oblique head of adductor pollicis':'Cabeça oblíqua do músculo adutor do polegar','Transverse head of adductor pollicis':'Cabeça transversa do músculo adutor do polegar',
'Oblique part of cricothyroid':'Parte oblíqua do músculo cricotireóideo','Straight part of cricothyroid':'Parte reta do músculo cricotireóideo',
'Opponens digiti minimi of foot':'Músculo oponente do dedo mínimo do pé','Opponens digiti minimi of hand':'Músculo oponente do dedo mínimo da mão',
'Set of anterior cervical intertransversarii':'Músculos intertransversários anteriores do pescoço','Set of posterior cervical intertransversarii':'Músculos intertransversários posteriores do pescoço',
'Set of dorsal interossei of hand':'Músculos interósseos dorsais da mão','Set of palmar interossei of hand':'Músculos interósseos palmares',
'Set of interspinales cervicis':'Músculos interespinais do pescoço','Set of interspinales lumborum':'Músculos interespinais do lombo',
'Set of levatores costarum breves':'Músculos levantadores curtos das costelas','Set of levatores costarum longi':'Músculos levantadores longos das costelas',
'Set of lumbricals of hand':'Músculos lumbricais da mão','Spinalis':'Músculo espinal','spinalis':'Músculo espinal','spinalis thoracis':'Músculo espinal do tórax',
'Superficial head of flexor pollicis brevis':'Cabeça superficial do músculo flexor curto do polegar','Thoracic rotator':'Músculo rotador do tórax','thoracic rotator':'Músculo rotador do tórax',
'Transverse arytenoid':'Músculo aritenóideo transverso','Uvular muscle':'Músculo da úvula',
'abductor hallucis':'Músculo abdutor do hálux','abductor pollicis brevis':'Músculo abdutor curto do polegar','abductor pollicis longus':'Músculo abdutor longo do polegar',
'adductor brevis':'Músculo adutor curto','adductor longus':'Músculo adutor longo','adductor magnus':'Músculo adutor magno','adductor minimus':'Músculo adutor mínimo',
'anconeus':'Músculo ancôneo','aryepiglotticus':'Músculo ariepiglótico','brachialis':'Músculo braquial','brachioradialis':'Músculo braquiorradial',
'cervical rotator':'Músculo rotador do pescoço','coccygeus':'Músculo isquiococcígeo','coracobrachialis':'Músculo coracobraquial','digastric':'Músculo digástrico',
'extensor carpi radialis brevis':'Músculo extensor radial curto do carpo','extensor carpi radialis longus':'Músculo extensor radial longo do carpo',
'extensor carpi ulnaris':'Músculo extensor ulnar do carpo','extensor digiti minimi':'Músculo extensor do dedo mínimo','extensor digitorum':'Músculo extensor dos dedos',
'extensor digitorum longus':'Músculo extensor longo dos dedos','extensor hallucis brevis':'Músculo extensor curto do hálux','extensor hallucis longus':'Músculo extensor longo do hálux',
'extensor indicis':'Músculo extensor do indicador','extensor pollicis brevis':'Músculo extensor curto do polegar','extensor pollicis longus':'Músculo extensor longo do polegar',
'external intercostal muscle':'Músculo intercostal externo','external oblique':'Músculo oblíquo externo do abdome','flexor accessorius':'Músculo quadrado plantar',
'flexor carpi radialis':'Músculo flexor radial do carpo','flexor digitorum brevis':'Músculo flexor curto dos dedos','flexor digitorum longus':'Músculo flexor longo dos dedos',
'flexor digitorum profundus':'Músculo flexor profundo dos dedos','flexor digitorum superficialis':'Músculo flexor superficial dos dedos','flexor hallucis longus':'Músculo flexor longo do hálux',
'flexor pollicis brevis':'Músculo flexor curto do polegar','flexor pollicis longus':'Músculo flexor longo do polegar','gemellus inferior':'Músculo gêmeo inferior','gemellus superior':'Músculo gêmeo superior',
'genioglossus':'Músculo genioglosso','geniohyoid':'Músculo gênio-hióideo','gluteus maximus':'Músculo glúteo máximo','gluteus medius':'Músculo glúteo médio','gluteus minimus':'Músculo glúteo mínimo',
'gracilis':'Músculo grácil','hyoglossus':'Músculo hioglosso','iliacus':'Músculo ilíaco','iliococcygeus':'Músculo iliococcígeo','iliocostalis cervicis':'Músculo iliocostal do pescoço',
'iliocostalis lumborum':'Músculo iliocostal do lombo','iliocostalis thoracis':'Músculo iliocostal do tórax','inferior oblique':'Músculo oblíquo inferior do olho','inferior rectus':'Músculo reto inferior do olho',
'infraspinatus muscle':'Músculo infraespinal','innermost intercostal muscle':'Músculo intercostal íntimo','internal intercostal muscle':'Músculo intercostal interno','interspinalis thoracis':'Músculo interespinal do tórax',
'lateral crico-arytenoid':'Músculo cricoaritenóideo lateral','lateral rectus':'Músculo reto lateral do olho','levator palpebrae superioris':'Músculo levantador da pálpebra superior',
'levator veli palatini':'Músculo levantador do véu palatino','longissimus capitis':'Músculo longuíssimo da cabeça','longissimus cervicis':'Músculo longuíssimo do pescoço','longissimus thoracis':'Músculo longuíssimo do tórax',
'longus capitis':'Músculo longo da cabeça','lumbar rotator':'Músculo rotador do lombo','medial rectus':'Músculo reto medial do olho','mylohyoid':'Músculo milo-hióideo','oblique arytenoid':'Músculo aritenóideo oblíquo',
'obliquus capitis inferior':'Músculo oblíquo inferior da cabeça','obliquus capitis superior':'Músculo oblíquo superior da cabeça','obturator externus':'Músculo obturador externo','obturator internus':'Músculo obturador interno',
'omohyoid':'Músculo omo-hióideo','opponens pollicis':'Músculo oponente do polegar','palmaris longus':'Músculo palmar longo','pectineus':'Músculo pectíneo','pectoralis minor':'Músculo peitoral menor',
'piriformis':'Músculo piriforme','plantaris':'Músculo plantar','platysma':'Platisma','popliteus':'Músculo poplíteo','posterior crico-arytenoid':'Músculo cricoaritenóideo posterior',
'pronator quadratus':'Músculo pronador quadrado','psoas major':'Músculo psoas maior','pubococcygeus':'Músculo pubococcígeo','puborectalis':'Músculo puborretal','quadratus femoris':'Músculo quadrado femoral',
'rectus capitis anterior':'Músculo reto anterior da cabeça','rectus capitis lateralis':'Músculo reto lateral da cabeça','rectus capitis posterior major':'Músculo reto posterior maior da cabeça',
'rectus capitis posterior minor':'Músculo reto posterior menor da cabeça','rectus femoris':'Músculo reto femoral','rhomboid major':'Músculo romboide maior','rhomboid minor':'Músculo romboide menor',
'sartorius':'Músculo sartório','scalenus anterior':'Músculo escaleno anterior','scalenus medius':'Músculo escaleno médio','scalenus posterior':'Músculo escaleno posterior',
'semimembranosus':'Músculo semimembranáceo','semispinalis capitis':'Músculo semiespinal da cabeça','semispinalis cervicis':'Músculo semiespinal do pescoço','semispinalis thoracis':'Músculo semiespinal do tórax',
'semitendinosus':'Músculo semitendíneo','serratus anterior':'Músculo serrátil anterior','serratus posterior inferior':'Músculo serrátil posterior inferior','serratus posterior superior':'Músculo serrátil posterior superior',
'set of anterior cervical intertransversarii':'Músculos intertransversários anteriores do pescoço','set of interspinales cervicis':'Músculos interespinais do pescoço',
'set of interspinales lumborum':'Músculos interespinais do lombo','set of posterior cervical intertransversarii':'Músculos intertransversários posteriores do pescoço',
'soleus':'Músculo sóleo','splenius capitis':'Músculo esplênio da cabeça','splenius cervicis':'Músculo esplênio do pescoço','sternocleidomastoid':'Músculo esternocleidomastóideo',
'sternohyoid':'Músculo esterno-hióideo','sternothyroid':'Músculo esternotireóideo','stylohyoid':'Músculo estilo-hióideo','subclavius':'Músculo subclávio','superficial perineal muscle':'Músculo transverso superficial do períneo',
'superior oblique':'Músculo oblíquo superior do olho','superior rectus':'Músculo reto superior do olho','supinator':'Músculo supinador','supraspinatus':'Músculo supraespinal',
'tensor veli palatini':'Músculo tensor do véu palatino','teres major':'Músculo redondo maior','teres minor':'Músculo redondo menor','thyro-arytenoid':'Músculo tireoaritenóideo','thyrohyoid':'Músculo tíreo-hióideo',
'transversus thoracis':'Músculo transverso do tórax','vastus intermedius':'Músculo vasto intermédio','vastus lateralis':'Músculo vasto lateral','vastus medialis':'Músculo vasto medial','vocalis':'Músculo vocal',
'fibularis brevis':'Músculo fibular curto','fibularis longus':'Músculo fibular longo','fibularis tertius':'Músculo fibular terceiro','levator scapulae':'Músculo levantador da escápula',
'subscapularis':'Músculo subescapular','tibialis anterior':'Músculo tibial anterior','tibialis posterior':'Músculo tibial posterior','iliotibial tract':'Trato iliotibial','tensor fasciae latae':'Músculo tensor da fáscia lata',
# sistema nervoso
'Anterior commissure':'Comissura anterior','Anterior part of superior temporal gyrus':'Parte anterior do giro temporal superior','Posterior part of superior temporal gyrus':'Parte posterior do giro temporal superior',
'Brachium of inferior colliculus':'Braço do colículo inferior','Brachium of superior colliculus':'Braço do colículo superior','Central canal of spinal cord':'Canal central da medula espinal',
'Cerebellum':'Cerebelo','Cerebral aqueduct':'Aqueduto do mesencéfalo','Commissure of fornix of forebrain':'Comissura do fórnice','Communicating branch of nasociliary nerve with ciliary ganglion':'Ramo comunicante do nervo nasociliar com o gânglio ciliar',
'Corpus callosum':'Corpo caloso','Habenula':'Habênula','Hypothalamus':'Hipotálamo','Inferior branch of oculomotor nerve':'Ramo inferior do nervo oculomotor','Superior branch of oculomotor nerve':'Ramo superior do nervo oculomotor',
'Interpeduncular fossa':'Fossa interpeduncular','Lamina terminalis':'Lâmina terminal','Mammillary body':'Corpo mamilar','Medulla oblongata':'Bulbo (medula oblonga)','Midbrain':'Mesencéfalo',
'Optic chiasm':'Quiasma óptico','Orbital gyrus':'Giro orbital','Peduncle of midbrain':'Pedúnculo cerebral','Pons':'Ponte','Posterior commissure':'Comissura posterior','Septum of telencephalon':'Septo pelúcido',
'Short ciliary nerve':'Nervo ciliar curto','Stria terminalis':'Estria terminal','stria terminalis':'Estria terminal','Tentorium cerebelli':'Tentório do cerebelo','Tuber cinereum':'Túber cinéreo',
'White matter of cerebral hemisphere':'Substância branca do hemisfério cerebral','amygdala':'Corpo amigdaloide','angular gyrus':'Giro angular','anterior ethmoidal nerve':'Nervo etmoidal anterior',
'caudate nucleus':'Núcleo caudado','ciliary ganglion':'Gânglio ciliar','cingulate gyrus':'Giro do cíngulo','fornix of forebrain':'Fórnice','frontal nerve':'Nervo frontal','fusiform gyrus':'Giro fusiforme',
'globus pallidus':'Globo pálido','hippocampus':'Hipocampo','inferior colliculus':'Colículo inferior','inferior frontal gyrus':'Giro frontal inferior','inferior temporal gyrus':'Giro temporal inferior',
'infratrochlear nerve':'Nervo infratroclear','insula':'Ínsula','internal capsule':'Cápsula interna','lacrimal nerve':'Nervo lacrimal','lateral geniculate body':'Corpo geniculado lateral',
'long ciliary nerve':'Nervo ciliar longo','medial geniculate body':'Corpo geniculado medial','middle frontal gyrus':'Giro frontal médio','middle temporal gyrus':'Giro temporal médio','nasociliary nerve':'Nervo nasociliar',
'occipital lobe':'Lobo occipital','ophthalmic nerve':'Nervo oftálmico','optic nerve':'Nervo óptico','optic tract':'Trato óptico','parahippocampal gyrus':'Giro para-hipocampal','postcentral gyrus':'Giro pós-central',
'posterior ethmoidal nerve':'Nervo etmoidal posterior','precentral gyrus':'Giro pré-central','putamen':'Putame','stria medullaris of thalamus':'Estria medular do tálamo','superior colliculus':'Colículo superior',
'superior frontal gyrus':'Giro frontal superior','superior parietal lobule':'Lóbulo parietal superior','supra-orbital nerve':'Nervo supraorbital','supramarginal gyrus':'Giro supramarginal',
'supratrochlear nerve':'Nervo supratroclear','thalamus':'Tálamo','trochlear nerve':'Nervo troclear',
# digestório
'Appendix':'Apêndice vermiforme','Ascending colon':'Colo ascendente','Caudate lobe of liver':'Lobo caudado do fígado','Common hepatic duct':'Ducto hepático comum','Cystic duct':'Ducto cístico',
'Descending colon':'Colo descendente','Distal part of ileum':'Parte distal do íleo','Middle part of ileum':'Parte média do íleo','Proximal part of ileum':'Parte proximal do íleo',
'Distal part of jejunum':'Parte distal do jejuno','Middle part of jejunum':'Parte média do jejuno','Proximal part of jejunum':'Parte proximal do jejuno','Duodenum':'Duodeno','Esophagus':'Esôfago',
'Gallbladder':'Vesícula biliar','Ileocecal junction':'Junção ileocecal','Mesentery of small intestine':'Mesentério','Mesoappendix':'Mesoapêndice','Pancreas':'Pâncreas','Pancreatic duct':'Ducto pancreático',
'Pancreatic duct tree':'Árvore do ducto pancreático','Parenchyma of pancreas':'Parênquima do pâncreas','Rectum':'Reto','Stomach':'Estômago','Taenia libera':'Tênia livre','Taenia mesocolica':'Tênia mesocólica',
'Taenia omentalis':'Tênia omental','Tongue':'Língua','Transverse colon':'Colo transverso','Transverse mesocolon':'Mesocolo transverso','duct of caudate lobe of liver':'Ducto do lobo caudado',
'hepatic duct':'Ducto hepático','sublingual gland':'Glândula sublingual','submandibular gland':'Glândula submandibular',
'Caudate lobe tributary of hepatic biliary tree':'Tributária do lobo caudado da árvore biliar',
# respiratório
'Epiglottis':'Epiglote','Septal nasal cartilage':'Cartilagem do septo nasal','Trachea':'Traqueia','inferior nasal concha':'Concha nasal inferior','inferior pharyngeal constrictor':'Músculo constritor inferior da faringe',
'lateral nasal cartilage':'Cartilagem nasal lateral','main bronchus':'Brônquio principal','main bronchus proper':'Brônquio principal (tronco)','middle pharyngeal constrictor':'Músculo constritor médio da faringe',
'palatopharyngeus':'Músculo palatofaríngeo','salpingopharyngeus':'Músculo salpingofaríngeo','stylopharyngeus':'Músculo estilofaríngeo','superior pharyngeal constrictor':'Músculo constritor superior da faringe',
# conjuntivo
'Check ligament of lateral rectus':'Ligamento de contenção do reto lateral','Check ligament of medial rectus':'Ligamento de contenção do reto medial','Hyo-epiglottic ligament':'Ligamento hioepiglótico',
'Interosseous membrane of forearm':'Membrana interóssea do antebraço','Interosseous membrane of leg':'Membrana interóssea da perna','Linea alba':'Linha alba','Median cricothyroid ligament':'Ligamento cricotireóideo mediano',
'Median thyrohyoid ligament':'Ligamento tíreo-hióideo mediano','Pharyngeal raphe':'Rafe da faringe','Tendinous arch of levator ani':'Arco tendíneo do músculo levantador do ânus','tendinous arch of levator ani':'Arco tendíneo do músculo levantador do ânus',
'Tendon of levator palpebrae superioris':'Tendão do levantador da pálpebra superior','Thyro-epiglottic ligament':'Ligamento tireoepiglótico','Trochlea of superior oblique':'Tróclea do oblíquo superior',
'calcaneal tendon':'Tendão do calcâneo (de Aquiles)','conus elasticus':'Cone elástico','intermediate tendon':'Tendão intermédio','lateral thyrohyoid ligament':'Ligamento tíreo-hióideo lateral',
'long plantar ligament':'Ligamento plantar longo','pterygomandibular raphe':'Rafe pterigomandibular','stylohyoid ligament':'Ligamento estilo-hióideo','thyrohyoid membrane':'Membrana tíreo-hióidea','vocal ligament':'Ligamento vocal',
# órgãos dos sentidos
'Anterior chamber of eyeball':'Câmara anterior do bulbo do olho','Choroid plexus of cerebral hemisphere':'Plexo corióideo','External ear':'Orelha externa','Flexor retinaculum of wrist':'Retináculo dos músculos flexores',
'Optic part of retina':'Parte óptica da retina','Suspensory ligament of lens':'Zônula ciliar','Tarsal plate of lower eyelid':'Tarso inferior','Tarsal plate of upper eyelid':'Tarso superior','choroid':'Corioide',
'common tendinous ring':'Anel tendíneo comum','cornea':'Córnea','corona ciliaris':'Coroa ciliar','iris':'Íris','lacrimal canaliculus':'Canalículo lacrimal','lacrimal gland':'Glândula lacrimal','lacrimal lake':'Lago lacrimal',
'lacrimal sac':'Saco lacrimal','lens':'Lente (cristalino)','nasolacrimal duct':'Ducto lacrimonasal','sclera':'Esclera','vitreous body':'Corpo vítreo',
# coração e ventrículos encefálicos
'Anterior cusp of aortic valve':'Válvula semilunar anterior da valva aórtica','posterior cusp of aortic valve':'Válvula semilunar posterior da valva aórtica',
'Anterior leaflet of mitral valve':'Válvula anterior da valva mitral','Posterior leaflet of mitral valve':'Válvula posterior da valva mitral',
'Anterior leaflet of tricuspid valve':'Válvula anterior da valva tricúspide','Posterior leaflet of tricuspid valve':'Válvula posterior da valva tricúspide','Septal leaflet of tricuspid valve':'Válvula septal da valva tricúspide',
'Cavity of atrium':'Cavidade do átrio','Cavity of ventricle':'Cavidade do ventrículo','Wall of atrium':'Parede do átrio','Wall of ventricle':'Parede do ventrículo',
'Fourth ventricle':'Quarto ventrículo','Third ventricle':'Terceiro ventrículo','lateral ventricle':'Ventrículo lateral','Interventricular foramen':'Forame interventricular',
'Posterior cusp of pulmonary valve':'Válvula semilunar posterior da valva do tronco pulmonar','anterior cusp of pulmonary valve':'Válvula semilunar anterior da valva do tronco pulmonar',
# genital, tegumento, urinário, endócrino, linfático
'Corpus cavernosum of penis':'Corpo cavernoso do pênis','Corpus spongiosum of penis':'Corpo esponjoso do pênis','Glans penis':'Glande do pênis','Prostate':'Próstata','deferent duct':'Ducto deferente',
'epididymis':'Epidídimo','seminal vesicle':'Glândula seminal','testis':'Testículo','Eyebrow':'Supercílio','Hair of head':'Cabelo','Lip':'Lábio','Pubic hair':'Pelos pubianos','Skin':'Pele',
'Urethra':'Uretra','Urinary bladder':'Bexiga urinária','kidney':'Rim','ureter':'Ureter','Pineal body':'Glândula pineal','Pituitary gland':'Hipófise','adrenal gland':'Glândula suprarrenal',
'Spleen':'Baço','lobe of thymus':'Lobo do timo',
# vasos com nome consagrado
'Abdominal aorta':'Parte abdominal da aorta','Arch of aorta':'Arco da aorta','Ascending aorta':'Parte ascendente da aorta','Descending aorta':'Aorta descendente','Descending thoracic aorta':'Parte torácica da aorta',
'Pulmonary trunk':'Tronco pulmonar','Celiac trunk':'Tronco celíaco','Celiac artery':'Tronco celíaco','Brachiocephalic artery':'Tronco braquiocefálico','Basilar artery':'Artéria basilar',
'Inferior vena cava':'Veia cava inferior','Superior vena cava':'Veia cava superior','Coronary sinus':'Seio coronário','Hepatic portal vein':'Veia porta do fígado','portal vein':'Veia porta',
'Azygos vein':'Veia ázigo','Hemiazygos vein':'Veia hemiázigo','Accessory hemiazygos vein':'Veia hemiázigo acessória','arteria princeps pollicis':'Artéria principal do polegar','arteria radialis indicis':'Artéria radial do indicador',
'Marginal artery of colon':'Artéria marginal do colo','dorsalis pedis artery':'Artéria dorsal do pé','costocervical trunk':'Tronco costocervical','thyrocervical trunk':'Tronco tireocervical',
'plantar arch':'Arco plantar profundo','Branch of anterior choroidal artery to posterior limb of internal capsule':'Ramo da artéria corióidea anterior para o ramo posterior da cápsula interna','Hepatic artery proper':'Artéria hepática própria','Set of plantar digital arteries proper':'Artérias digitais plantares próprias','transverse cervical artery':'Artéria transversa do pescoço','deep palmar arch':'Arco palmar profundo','superficial palmar arterial arch':'Arco palmar superficial',
}

# ---------- regras para padrões numerados ----------
def rules(n):
    m = re.fullmatch(r'(\w+) (cervical|thoracic|lumbar) vertebra', n, re.I)
    if m: return f"{ORDF[m[1].lower()].capitalize()} vértebra {REGION[m[2].lower()]}"
    m = re.fullmatch(r'Intervertebral disk of (.+)', n)
    if m:
        inner = rules(m[1]) or D.get(m[1])
        return 'Disco intervertebral da ' + inner[0].lower() + inner[1:] if inner and 'vértebra' in inner else ('Disco intervertebral do ' + inner if inner else None)
    m = re.fullmatch(r'(\w+) rib', n, re.I)
    if m and m[1].lower() in ORDF: return f"{ORDF[m[1].lower()].capitalize()} costela"
    m = re.fullmatch(r'(\w+) costal cartilage', n, re.I)
    if m: return f"Cartilagem costal da {ORDF[m[1].lower()]} costela"
    m = re.fullmatch(r'(\w+) (metacarpal|metatarsal) bone', n, re.I)
    if m: return f"{ORD[m[1].lower()].capitalize()} osso {'metacarpal' if m[2]=='metacarpal' else 'metatarsal'}"
    m = re.fullmatch(r'(Distal|Middle|Proximal) phalanx of (.+)', n)
    if m: return f"Falange {dict(Distal='distal',Middle='média',Proximal='proximal')[m[1]]} {FING[m[2]]}"
    m = re.fullmatch(r'(upper|lower) (.+) tooth', n)
    if m:
        t = m[2].replace('secondary ','')
        tt = {'central incisor':'Incisivo central','lateral incisor':'Incisivo lateral','canine':'Canino','first premolar':'Primeiro pré-molar','second premolar':'Segundo pré-molar',
              'first molar':'Primeiro molar','second molar':'Segundo molar'}[t]
        return f"{tt} {'superior' if m[1]=='upper' else 'inferior'}"
    m = re.fullmatch(r'(Proper palmar digital vein|Medial proper palmar digital artery|Lateral proper palmar digital artery) of (.+)', n)
    if m:
        base = {'Proper palmar digital vein':'Veia digital palmar própria','Medial proper palmar digital artery':'Artéria digital palmar própria medial','Lateral proper palmar digital artery':'Artéria digital palmar própria lateral'}[m[1]]
        return f"{base} {FING[m[2]]}"
    m = re.fullmatch(r'Hepatovenous segment (\w+)', n)
    if m: return f"Segmento hepatovenoso {m[1]}"
    return None

# ---------- tradutor de padrões para vasos e restos ----------
# substantivo: (pt, gênero)
N = {'artery':('artéria','f'),'arteries':('artérias','fp'),'vein':('veia','f'),'veins':('veias','fp'),'branch':('ramo','m'),'branches':('ramos','mp'),'trunk':('tronco','m'),
     'part':('parte','f'),'division':('divisão','f'),'segment':('segmento','m'),'tributary':('tributária','f'),'tree':('árvore','f'),'arch':('arco','m'),'network':('rede','f'),
     'sinus':('seio','m'),'aorta':('aorta','f'),'sulcus':('sulco','m'),'gyrus':('giro','m'),'colon':('colo','m'),'penis':('pênis','m'),'foot':('pé','m'),'hand':('mão','f'),
     'finger':('dedo','m'),'ventricle':('ventrículo','m'),'limb':('ramo','m'),'capsule':('cápsula','f'),'lobe':('lobo','m'),'thoracic aorta':('parte torácica da aorta','f'),
     'liver':('fígado','m'),'bronchial tree':('árvore brônquica','f'),'biliary tree':('árvore biliar','f'),'hepatic biliary tree':('árvore biliar hepática','f'),'set':('conjunto','m')}
A = {'anterior':'anterior','posterior':'posterior','superior':'superior','inferior':'inferior','lateral':'lateral','medial':'medial','middle':'médio','central':'central',
     'deep':'profundo','superficial':'superficial','common':'comum','internal':'interno','external':'externo','proper':'próprio','accessory':'acessório','great':'magno','small':'parvo',
     'ascending':'ascendente','descending':'descendente','recurrent':'recorrente','circumflex':'circunflexo','communicating':'comunicante','collateral':'colateral','marginal':'marginal',
     'segmental':'segmentar','basal':'basal','apical':'apical','dorsal':'dorsal','palmar':'palmar','plantar':'plantar','digital':'digital','metacarpal':'metacarpal','metatarsal':'metatarsal',
     'hepatic':'hepático','portal':'porta','pulmonary':'pulmonar','renal':'renal','splenic':'esplênico','gastric':'gástrico','colic':'cólico','ileal':'ileal','ileocolic':'ileocólico',
     'sigmoid':'sigmóideo','rectal':'retal','mesenteric':'mesentérico','pancreatic':'pancreático','pancreaticoduodenal':'pancreaticoduodenal','gastroduodenal':'gastroduodenal',
     'gastroepiploic':'gastromental','gastro-epiploic':'gastromental','cecal':'cecal','appendicular':'apendicular','phrenic':'frênico','lumbar':'lombar','sacral':'sacral','iliac':'ilíaco',
     'femoral':'femoral','popliteal':'poplíteo','tibial':'tibial','fibular':'fibular','genicular':'genicular','saphenous':'safeno','gluteal':'glúteo','obturator':'obturatório',
     'pudendal':'pudendo','epigastric':'epigástrico','intercostal':'intercostal','subcostal':'subcostal','thoracic':'torácico','musculophrenic':'musculofrênico','axillary':'axilar',
     'brachial':'braquial','radial':'radial','ulnar':'ulnar','interosseous':'interósseo','humeral':'umeral','scapular':'escapular','subscapular':'subescapular','suprascapular':'supraescapular',
     'thoracodorsal':'toracodorsal','thoraco-acromial':'toracoacromial','acromial':'acromial','deltoid':'deltóideo','pectoral':'peitoral','subclavian':'subclávio','jugular':'jugular',
     'brachiocephalic':'braquiocefálico','vertebral':'vertebral','carotid':'carótido','cervical':'cervical','thyroid':'tireóideo','spinal':'espinal','cerebral':'cerebral','cerebellar':'cerebelar',
     'pontine':'pontino','choroidal':'corióideo','callosomarginal':'calosomarginal','pericallosal':'pericaloso','frontobasal':'frontobasal','occipital':'occipital','parietal':'parietal',
     'temporal':'temporal','prefrontal':'pré-frontal','polar':'polar','splenial':'esplenial','thalamogeniculate':'talamogeniculado','thalamoperforating':'talamoperfurante','ophthalmic':'oftálmico',
     'coronary':'coronário','interventricular':'interventricular','septal':'septal','ventricular':'ventricular','diagonal':'diagonal','conus':'do cone','cardiac':'cardíaco','bronchial':'brônquico',
     'esophageal':'esofágico','oesophageal':'esofágico','suprarenal':'suprarrenal','testicular':'testicular','iliolumbar':'iliolombar','azygos':'ázigo','lingular':'lingular','lobar':'lobar',
     'perforating':'perfurante','calcaneal':'calcâneo','tarsal':'tarsal','arcuate':'arqueado','carpal':'carpal','cephalic':'cefálico','basilic':'basílico','cubital':'intermédio do cotovelo',
     'antebrachial':'intermédio do antebraço','median':'mediano','venous':'venoso','upper':'superior','first':'primeiro','second':'segundo','third':'terceiro','fourth':'quarto',
     'anterolateral':'anterolateral','posteromedial':'posteromedial','intermediomedial':'intermediomedial','paracentral':'paracentral','precuneal':'pré-cúneo','laterobasal':'laterobasal',
     'mediobasal':'mediobasal','subsuperior':'subsuperior','postcommunicating':'pós-comunicante','precommunicating':'pré-comunicante','insular':'insular','sphenoid':'esfenoidal',
     'temporo-occipital':'temporoccipital','terminal':'terminal','hypothalamic':'hipotalâmico','vermian':'vermiano','caudal':'caudal','ureteric':'uretérico','distal':'distal','caudate':'caudado',
     'pre-hepatic':'pré-hepático','perforating':'perfurante','lobe':'lobar'}
# termos do lado "of X" que já viram locução pronta
OFX = {'colon':'do colo','penis':'do pênis','foot':'do pé','hand':'da mão','index finger':'do dedo indicador','little finger':'do dedo mínimo','middle finger':'do dedo médio',
       'ring finger':'do dedo anular','central sulcus':'do sulco central','postcentral sulcus':'do sulco pós-central','precentral sulcus':'do sulco pré-central','angular gyrus':'para o giro angular',
       'arch of aorta':'do arco da aorta','thoracic aorta':'da parte torácica da aorta','ventricle':'do ventrículo','ileum':'do íleo','jejunum':'do jejuno','liver':'do fígado'}

def fem(adj):
    if adj.endswith('o') and not adj.endswith('do cone'): return adj[:-1]+'a'
    if adj.endswith('ôr'): return adj
    return adj

def np_pt(phrase):
    """'posterior inferior cerebellar artery' -> ('artéria cerebelar inferior posterior','f')"""
    w = phrase.lower().split()
    # cabeça composta conhecida
    for k in sorted(N, key=lambda s:-len(s.split())):
        kw = k.split()
        if w[-len(kw):] == kw:
            head, g = N[k]; mods = w[:-len(kw)]; break
    else:
        return None
    out = []
    for m in reversed(mods):
        if m not in A: return None
        a = A[m]
        if m in ('first','second','third','fourth'):
            continue
        out.append(fem(a) if g.startswith('f') else a)
    circ=[x for x in out if x.startswith('circunflex')]
    out=circ+[x for x in out if not x.startswith('circunflex')]
    if g.endswith('p'): out = [x+'s' if not x.endswith('s') else x for x in out]
    ordw = [m for m in mods if m in ('first','second','third','fourth')]
    pre = ''
    if ordw:
        o = A[ordw[0]]; pre = (fem(o) if g.startswith('f') else o) + ' '
    return (pre + head + (' ' + ' '.join(out) if out else '')).strip(), g

def art(g):
    return {'m':'do','f':'da','mp':'dos','fp':'das'}[g]

def compose(n):
    parts = re.split(r' of | to ', n)
    if n.lower().startswith('set of '):
        inner = compose(n[7:])
        return ('Conjunto de ' + inner[0].lower() + inner[1:]) if inner else None
    segs = []
    for i, p in enumerate(parts):
        pl = p.lower()
        if i > 0 and pl in OFX: segs.append((OFX[pl], None)); continue
        if pl in (k.lower() for k in D):
            k = next(k for k in D if k.lower()==pl); segs.append((D[k].lower(), 'f' if D[k].lower().startswith(('artéria','veia','parte','aorta')) else 'm')); continue
        r = np_pt(p)
        if not r: return None
        segs.append(r)
    out = segs[0][0]
    for s, g in segs[1:]:
        if g is None: out += ' ' + s
        else: out += ' ' + art(g) + ' ' + s
    return out[0].upper() + out[1:]

def translate(base):
    if base in D: return D[base], 'manual'
    r = rules(base)
    if r: return r, 'regra'
    c = compose(base)
    if c: return c, 'padrão'
    return None, None

SIDE = re.compile(r'\b(left|right)\s+', re.I)
atlas = json.load(open(ATLAS))
out, stats, missing = {}, collections.Counter(), []
for p in atlas['parts']:
    name = p['name']
    sides = SIDE.findall(name)
    base = SIDE.sub('', name).strip()
    pt, how = translate(base)
    if not pt:
        missing.append(base); stats['faltou'] += 1; continue
    stats[how] += 1
    if sides:
        pt += ' (lado ' + ('esquerdo' if sides[0].lower()=='left' else 'direito') + ')'
    out[name] = pt
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=0)
print(dict(stats))
print('faltando:', len(set(missing)))
for m in sorted(set(missing)): print('  ', m)

// Demonstração "o que acontece quando alguém cria um contrato" (Requisicao.astro).
// Trecho resumido de backend/app/routes/contract.py do LocTis.
// O primeiro número de cada linha diz a qual etapa ela pertence (-1: nenhuma).
export const linhas: [number, string][] = [
  [-1, '@router.post("/register", status_code=201)'],
  [-1, 'def contract_create('],
  [1, '    contract: SchemaContractCreate,'],
  [-1, '    db: Session = Depends(get_db),'],
  [0, '    cl = Depends(get_current_user),'],
  [-1, '):'],
  [2, '    prop = db.execute(select(Property).where('],
  [2, '        Property.id == contract.property_id,'],
  [2, '        Property.landlord_id == cl.id,'],
  [2, '    )).scalar_one_or_none()'],
  [2, '    if prop is None:'],
  [2, '        raise HTTPException(404)'],
  [-1, ''],
  [3, '    client = db.execute(select(Client).where('],
  [3, '        Client.id == contract.client_id,'],
  [3, '        Client.landlord_id == cl.id,'],
  [3, '    )).scalar_one_or_none()'],
  [3, '    if client is None:'],
  [3, '        raise HTTPException(404)'],
  [-1, ''],
  [4, '    db.add(Contract(landlord_id=cl.id, ...))'],
  [4, '    try:'],
  [4, '        db.commit()'],
  [4, '    except IntegrityError:'],
  [4, '        db.rollback()'],
  [4, '        raise HTTPException(400)'],
];

// Etapa em que cada cenário para (5 = passou por todas) e o corpo enviado.
export const cenarios = [
  { para: 5, status: 201, corpo: { property_id: 7, client_id: 3, value: 1500, start_date: '2026-01-01', end_date: '2026-12-31' } },
  { para: 0, status: 401, corpo: { property_id: 7, client_id: 3, value: 1500, start_date: '2026-01-01', end_date: '2026-12-31' } },
  { para: 1, status: 422, corpo: { property_id: 7, value: 'mil' } },
  { para: 2, status: 404, corpo: { property_id: 42, client_id: 3, value: 1500, start_date: '2026-01-01', end_date: '2026-12-31' } },
  { para: 4, status: 400, corpo: { property_id: 7, client_id: 3, value: 1500, start_date: '2026-12-31', end_date: '2026-01-01' } },
];

const SAMPLE_ITEM = 'Basic Crew Neck T-Shirt';

function buildCandidateUser() {
  const stamp = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  return {
    name: `Alex Borchenko ${stamp}`,
    email: `alex_${stamp}@example.com`,
    password: 'TestPassw0rdBimBamBam2026',
    address: '77 Pushkina St, Moscow, 308777'
  };
}

module.exports = { SAMPLE_ITEM, buildCandidateUser };
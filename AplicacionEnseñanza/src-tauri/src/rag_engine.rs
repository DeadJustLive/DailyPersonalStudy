use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Serialize, Deserialize, Clone)]
pub struct VectorDocument {
    pub id: String,
    pub vector: Vec<f32>,
}

pub fn cosine_similarity(a: &[f32], b: &[f32]) -> f32 {
    if a.len() != b.len() || a.is_empty() {
        return 0.0;
    }
    
    let mut dot_product = 0.0;
    let mut norm_a = 0.0;
    let mut norm_b = 0.0;
    
    for i in 0..a.len() {
        dot_product += a[i] * b[i];
        norm_a += a[i] * a[i];
        norm_b += b[i] * b[i];
    }
    
    if norm_a == 0.0 || norm_b == 0.0 {
        return 0.0;
    }
    
    dot_product / (norm_a.sqrt() * norm_b.sqrt())
}

pub fn load_index(vault_path: &str) -> Vec<VectorDocument> {
    let index_path = Path::new(vault_path).join("vector_index.json");
    if let Ok(content) = fs::read_to_string(&index_path) {
        if let Ok(docs) = serde_json::from_str::<Vec<VectorDocument>>(&content) {
            return docs;
        }
    }
    Vec::new()
}

pub fn save_index(vault_path: &str, docs: &[VectorDocument]) -> Result<(), String> {
    let index_path = Path::new(vault_path).join("vector_index.json");
    let content = serde_json::to_string(docs).map_err(|e| e.to_string())?;
    fs::write(&index_path, content).map_err(|e| e.to_string())?;
    Ok(())
}

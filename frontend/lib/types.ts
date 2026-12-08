export interface Route { id:string;label:string;supported_sources:string[];scope?:string }
export interface Example {id:string;route:string;source_language:string;target_language:string;title:string;description:string;expected_status:string;source_code:string;target_code:string;is_bundled:boolean}
export interface Comparison {input:number;expected:string;actual:string;passed:boolean}
export interface Verification {status:'passed'|'failed';checked_at:string;cases:{build_run_id:string;comparisons:Comparison[]}}
export interface Review {id:string;decision:'approved'|'changes_requested';note:string;created_at:string}

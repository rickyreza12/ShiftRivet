import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CASES = {"csharp-java":[0,99,100,101,250],"python-rust":[0,4,5,9,10,-1],"javascript-cpp":[0,99,100,101,200]}

def run(command, cwd=None, stdin=None):
    return subprocess.run(command, cwd=cwd, input=stdin, capture_output=True, text=True, timeout=90, check=True).stdout.strip()

def check():
    results=[]
    with tempfile.TemporaryDirectory() as temp:
        work=Path(temp)
        for name,values in CASES.items():
            folder=ROOT/"fixtures"/name
            data="\n".join(map(str,values))+"\n"
            if name=="csharp-java":
                dot=work/"dot";dot.mkdir()
                (dot/"Program.cs").write_text((folder/"source.cs").read_text())
                (dot/"source.csproj").write_text((folder/"source.csproj").read_text())
                run(["dotnet","build","source.csproj","-c","Release","-o",str(dot/"out")],cwd=dot)
                expected=run(["dotnet",str(dot/"out"/"source.dll")],stdin=data).splitlines()
                java=work/"java";java.mkdir()
                (java/"Main.java").write_text((folder/"target.java").read_text())
                run(["javac","Main.java"],cwd=java)
                actual=run(["java","-cp",str(java),"Main"],stdin=data).splitlines()
            elif name=="python-rust":
                expected=run(["python",str(folder/"source.py")],stdin=data).splitlines()
                binary=work/"rust-output"
                run(["rustc","-O","-o",str(binary),str(folder/"target.rs")])
                actual=run([str(binary)],stdin=data).splitlines()
            else:
                expected=run(["node",str(folder/"source.js")],stdin=data).splitlines()
                binary=work/"cpp-output"
                run(["g++","-std=c++17","-O2","-o",str(binary),str(folder/"target.cpp")])
                actual=run([str(binary)],stdin=data).splitlines()
            assert len(expected)==len(values)==len(actual)
            comparisons=[dict(input=value,expected=e,actual=a,passed=e==a) for value,e,a in zip(values,expected,actual)]
            results.append(dict(example_id=name,status="passed" if all(c["passed"] for c in comparisons) else "failed",provenance="github_actions_build_check",cases=comparisons))
    assert [r["status"] for r in results]==["passed","passed","failed"],results
    assert [c["input"] for c in results[2]["cases"] if not c["passed"]]==[100]
    return results

if __name__=="__main__":
    Path("build-evidence.json").write_text(json.dumps({"results":check()},indent=2))
    print(Path("build-evidence.json").read_text())

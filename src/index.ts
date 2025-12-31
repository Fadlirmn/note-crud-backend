import express from "express";
import cors from "cors";
import { db } from "./db";

const app = express()
const port =3000;

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}))



/*create note*/
app.post("/notes", async(req,res)=>{
    try{
    const {title, note} = req.body
    if (!title||!note){
        return res.status(400).json({error:"title & note required!!!"})
    }
    await db.query(
        "INSERT INTO note (title, note) VALUES ($1, $2)",[title,note]
    )
    res.json({messsage:"note created!!!"})

    }catch(err){
        console.error("ERROR INSERT: ", err)
        res.status(500).json({error:"insert failed"})
    }

    
})

/*Read note */
app.get("/notes", async(_req,res)=>{
    const result= await  db.query("SELECT * FROM note")
    res.json(result.rows)
})

/**update */
app.put("/notes/:id", async(req,res)=>{
    const {id} = req.params
    const {title,note} = req.body

    await db.query( 
        "UPDATE note SET title=$1, note=$2 WHERE id=$3",[title,note, id]
    )
    res.json({message:"note has updated!!!"})
})

/**delete */
app.delete("/notes/:id", async(req,res)=>{
    const {id} = req.params

    await db.query( 
        "DELETE FROM note WHERE id=$1",[id]
    )
    res.json({message:"note has DELETED!!!"})
})



app.get("/", (_req,res)=>{
    res.json({message:"api Running!!"})

})

app.listen(port,()=>{
    console.log(`server running at render${port}`)
})